import { Injectable, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { MailerService } from '../common/services/mailer.service';
import { CreateLeaseListingDto } from './dto/create-lease-listing.dto';
import { UpdateLeaseListingDto } from './dto/update-lease-listing.dto';
import { ListingStatus, VehicleType } from '@prisma/client';

@Injectable()
export class LeaseListingService {
    constructor(private prisma: PrismaService, private notifications: NotificationsService, private mailerService: MailerService) { }

    async create(dealerId: string, dto: CreateLeaseListingDto) {
        try {
            const created = await this.prisma.leaseListing.create({
                data: {
                    dealerId,
                    year: dto.year,
                    make: dto.make,
                    model: dto.model,
                    trim: dto.trim,
                    vehicleType: dto.vehicleType || VehicleType.New,
                    monthlyPayment: dto.monthlyPayment,
                    dueAtSigning: dto.dueAtSigning,
                    leaseTermMonths: dto.leaseTermMonths,
                    mileagePerYear: dto.mileagePerYear,
                    currentMiles: dto.currentMiles ?? 0,
                    dealsAvailable: dto.dealsAvailable,
                    description: dto.description,
                    photos: dto.photos || [],
                    disclaimer: dto.disclaimer,
                    // Use status from DTO if provided, otherwise default to Active for dealer listings
                    status: (dto.status as ListingStatus) || ListingStatus.Active,
                },
            });

            console.log('[LeaseListingService:create] Created lease listing:', { id: created.id, dealerId: created.dealerId, make: created.make });

            // Notify seller and admins
            try {
                console.log('[LeaseListingService:create] Creating notification for seller:', created.dealerId);
                await this.notifications.createNotification({
                    recipientId: created.dealerId,
                    type: 'lease.create',
                    message: `Your lease listing was created: ${created.make} ${created.model}`,
                    data: { leaseId: created.id },
                    actorId: created.dealerId,
                });
                console.log('[LeaseListingService:create] Seller notification created successfully');
            } catch (e) {
                console.warn('Failed to create seller notification for lease listing', e);
            }

            try {
                console.log('[LeaseListingService:create] Creating admin notification');
                await this.notifications.createNotification({
                    recipientRole: 'ADMIN',
                    type: 'lease.create',
                    message: `New lease listing by ${created.dealerId}: ${created.make} ${created.model}`,
                    data: { leaseId: created.id, dealerId: created.dealerId },
                    actorId: created.dealerId,
                });
                console.log('[LeaseListingService:create] Admin notification created successfully');
            } catch (e) {
                console.warn('Failed to create admin notification for lease listing', e);
            }

            return created;
        } catch (error) {
            console.error('LeaseListingService.create error:', error);
            throw new InternalServerErrorException('Failed to create lease listing');
        }
    }

    async createForBroker(brokerId: string, dto: CreateLeaseListingDto) {
        try {
            // Enforce the per-broker listing limit stored on the broker row
            try {
                const broker = await this.prisma.broker.findUnique({
                    where: { id: brokerId },
                    select: { brokerListingLimit: true },
                });
                const limit = broker?.brokerListingLimit ?? 5;
                if (limit !== undefined && limit !== null) {
                    const current = await this.prisma.leaseListing.count({ where: { brokerId } });
                    if (current >= limit) {
                        throw new BadRequestException(`Broker has reached the maximum lease listing limit of ${limit}`);
                    }
                }
            } catch (e) {
                // ignore config errors and proceed (fail-open), unless it's our BadRequestException
                if (e instanceof BadRequestException) throw e;
            }
            const created = await this.prisma.leaseListing.create({
                // Cast to any because generated Prisma types may require dealerId in some
                // client builds; creating for broker should only set brokerId.
                data: {
                    dealerId: null,
                    brokerId,
                    year: dto.year,
                    make: dto.make,
                    model: dto.model,
                    trim: dto.trim,
                    vehicleType: dto.vehicleType || VehicleType.New,
                    monthlyPayment: dto.monthlyPayment,
                    dueAtSigning: dto.dueAtSigning,
                    leaseTermMonths: dto.leaseTermMonths,
                    mileagePerYear: dto.mileagePerYear,
                    currentMiles: dto.currentMiles ?? 0,
                    dealsAvailable: dto.dealsAvailable,
                    description: dto.description,
                    photos: dto.photos || [],
                    disclaimer: dto.disclaimer,
                    // Use status from DTO if provided, otherwise default to Pending for broker listings
                    status: (dto.status as ListingStatus) || ListingStatus.Pending,
                } as any,
            });

            // Notify broker and admins
            try {
                // Brokers are stored in a separate table; notifications.recipientId references Dealer table.
                // Store broker-specific notifications using recipientRole = SELLER and include brokerId in data so
                // broker clients (which query with role BROKER mapped to SELLER) will receive them.
                await this.notifications.createNotification({
                    recipientRole: 'SELLER',
                    type: 'lease.create',
                    message: `Your lease listing was created: ${created.make} ${created.model}`,
                    data: { leaseId: created.id, brokerId: created.brokerId },
                    actorId: created.brokerId,
                });
            } catch (e) {
                console.warn('Failed to create broker notification for lease listing', e);
            }

            try {
                await this.notifications.createNotification({
                    recipientRole: 'ADMIN',
                    type: 'lease.create',
                    message: `New lease listing by broker ${created.brokerId}: ${created.make} ${created.model}`,
                    data: { leaseId: created.id, brokerId: created.brokerId },
                    actorId: created.brokerId,
                });
            } catch (e) {
                console.warn('Failed to create admin notification for broker lease listing', e);
            }

            return created;
        } catch (error) {
            console.error('LeaseListingService.createForBroker error:', error);
            if (error instanceof BadRequestException) throw error;
            throw new InternalServerErrorException('Failed to create lease listing for broker');
        }
    }

    async findByDealer(dealerId: string) {
        return this.prisma.leaseListing.findMany({ where: { dealerId }, orderBy: { createdAt: 'desc' } });
    }

    async findByBroker(brokerId: string) {
        return this.prisma.leaseListing.findMany({ where: { brokerId }, orderBy: { createdAt: 'desc' } });
    }

    async findOne(id: string) {
        return this.prisma.leaseListing.findUnique({ where: { id } });
    }

    async update(id: string, dto: UpdateLeaseListingDto) {
        const data = Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined));

        // Load existing listing to detect status changes and owner info
        const existing = await this.prisma.leaseListing.findUnique({
            where: { id },
            include: {
                dealer: { select: { id: true, name: true, email: true, leadEmail: true } },
                broker: { select: { id: true, name: true, email: true, leadEmail: true } },
            },
        });
        const prevStatus = existing?.status;

        const updated = await this.prisma.leaseListing.update({
            where: { id },
            data,
            include: {
                dealer: { select: { id: true, name: true, email: true, leadEmail: true } },
                broker: { select: { id: true, name: true, email: true, leadEmail: true } },
            },
        });

        // Notify owner (dealer or broker) about the update
        try {
            if (updated.dealerId) {
                await this.notifications.createNotification({
                    recipientId: updated.dealerId,
                    type: 'lease.update',
                    message: `Your lease listing was updated: ${updated.year} ${updated.make} ${updated.model}`,
                    data: { leaseId: updated.id },
                    actorId: updated.dealerId,
                });
            } else if (updated.brokerId) {
                // Brokers are stored separately; use recipientRole = SELLER and include brokerId in data
                await this.notifications.createNotification({
                    recipientRole: 'SELLER',
                    type: 'lease.update',
                    message: `Your lease listing was updated: ${updated.year} ${updated.make} ${updated.model}`,
                    data: { leaseId: updated.id, brokerId: updated.brokerId },
                    actorId: updated.brokerId,
                });
            }
        } catch (e) {
            console.warn('Failed to create owner lease update notification', e);
        }

        // Notify admins about the listing update
        try {
            await this.notifications.createNotification({
                recipientRole: 'ADMIN',
                type: 'lease.update',
                message: `Lease listing updated by ${updated.dealer?.name || updated.broker?.name || updated.dealerId || updated.brokerId}: ${updated.year} ${updated.make} ${updated.model}`,
                data: { leaseId: updated.id, dealerId: updated.dealerId, brokerId: updated.brokerId },
                actorId: updated.dealerId || updated.brokerId || null,
            });
        } catch (e) {
            console.warn('Failed to create admin lease update notification', e);
        }

        // If status changed to Active, notify owner of approval (DB notification + email)
        if (dto && (dto as any).status && (dto as any).status === 'Active' && prevStatus !== 'Active') {
            try {
                if (updated.dealerId) {
                    await this.notifications.createNotification({
                        recipientId: updated.dealerId,
                        type: 'lease.approved',
                        message: `Your lease listing has been approved and is now active: ${updated.make} ${updated.model}`,
                        data: { leaseId: updated.id },
                        actorId: null,
                    });
                } else if (updated.brokerId) {
                    await this.notifications.createNotification({
                        recipientRole: 'SELLER',
                        type: 'lease.approved',
                        message: `Your lease listing has been approved and is now active: ${updated.make} ${updated.model}`,
                        data: { leaseId: updated.id, brokerId: updated.brokerId },
                        actorId: null,
                    });
                }
            } catch (e) {
                console.warn('Failed to create lease approval notification', e);
            }

            // Send activation email to owner's leadEmail (if present)
            try {
                const ownerLeadEmail = (updated as any).dealer?.leadEmail || (updated as any).broker?.leadEmail;
                const title = `${updated.year} ${updated.make} ${updated.model}`;
                if (ownerLeadEmail) {
                    await this.mailerService.sendLeaseActivatedEmail(ownerLeadEmail, title, updated.id);
                } else {
                    console.warn('No leadEmail found for lease listing owner', updated.id);
                }
            } catch (e) {
                console.warn('Failed to send lease activation email', e);
            }
        }

        return updated;
    }

    async delete(id: string) {
        return this.prisma.leaseListing.delete({ where: { id } });
    }

    async findAll(page: number = 1, limit: number = 12, filters?: any) {
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters) {
            if (filters.dealerId) where.dealerId = filters.dealerId;
            // A displayed make represents every casing stored in the database
            // (for example, selecting Toyota also returns `toyota`).
            if (filters.makes && filters.makes.length > 0) {
                where.OR = filters.makes.map((make: string) => ({
                    make: { equals: make, mode: 'insensitive' },
                }));
            }
            if (filters.models && filters.models.length > 0) where.model = { in: filters.models };
            if (filters.status) where.status = filters.status;
            if (filters.minYear !== undefined || filters.maxYear !== undefined) {
                where.year = {};
                if (filters.minYear !== undefined) where.year.gte = Number(filters.minYear);
                if (filters.maxYear !== undefined) where.year.lte = Number(filters.maxYear);
            }
            if (filters.minMonthlyPayment !== undefined || filters.maxMonthlyPayment !== undefined) {
                where.monthlyPayment = {};
                if (filters.minMonthlyPayment !== undefined) where.monthlyPayment.gte = Number(filters.minMonthlyPayment);
                if (filters.maxMonthlyPayment !== undefined) where.monthlyPayment.lte = Number(filters.maxMonthlyPayment);
            }
            if (filters.maxDueAtSigning !== undefined) {
                where.dueAtSigning = { lte: Number(filters.maxDueAtSigning) };
            }
            if (filters.mileagePerYear !== undefined || filters.maxMileagePerYear !== undefined) {
                where.mileagePerYear = {};
                if (filters.mileagePerYear !== undefined) where.mileagePerYear.equals = Number(filters.mileagePerYear);
                if (filters.maxMileagePerYear !== undefined) where.mileagePerYear.lte = Number(filters.maxMileagePerYear);
            }
            if (filters.minLeaseTermMonths !== undefined) {
                where.leaseTermMonths = { gte: Number(filters.minLeaseTermMonths) };
            }
        }

        const [listings, total] = await Promise.all([
            this.prisma.leaseListing.findMany({
                where,
                include: {
                    dealer: { select: { id: true, name: true, email: true, phone: true } },
                    broker: { select: { id: true, name: true, email: true, phone: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip: 0,
                take: 10000,
            }),
            this.prisma.leaseListing.count({ where }),
        ]);

        // Apply pagination
        const paginated = listings.slice(skip, skip + limit);
        const finalTotal = listings.length;

        return {
            data: paginated,
            meta: {
                total: finalTotal,
                page,
                limit,
                totalPages: Math.ceil(finalTotal / limit),
            },
        };
    }

    // Get filter options (makes, models grouped by make)
    async getFilterOptions() {
        // Filter menus are public, so never expose makes/models from pending,
        // archived, or otherwise inactive lease listings.
        const where: any = { status: ListingStatus.Active };

        const makes = await this.prisma.leaseListing.groupBy({
            by: ['make'],
            where,
            _count: { make: true },
            orderBy: { make: 'asc' },
        });

        const modelsData = await this.prisma.leaseListing.findMany({
            where,
            select: { make: true, model: true },
            distinct: ['make', 'model'],
            orderBy: [{ make: 'asc' }, { model: 'asc' }],
        });

        const modelsByMake: Record<string, string[]> = {};
        modelsData.forEach(({ make, model }) => {
            if (!make || !model) return;
            if (!modelsByMake[make]) modelsByMake[make] = [];
            if (!modelsByMake[make].includes(model)) modelsByMake[make].push(model);
        });

        return {
            makes: makes.map(({ make, _count }) => ({ value: make, count: _count.make })),
            modelsByMake,
        };
    }

    // Buyer link helpers (used for permission checks)
    async getDealerIdForBuyer(buyerId: string): Promise<string | null> {
        const user = await this.prisma.user.findUnique({ where: { id: buyerId } });
        return user?.dealer_id || null;
    }
    async isLinkedBuyer(userId: string, dealerId: string): Promise<boolean> {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        return user?.dealer_id === dealerId;
    }

}
