import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateLeaseListingDto } from './dto/create-lease-listing.dto';
import { UpdateLeaseListingDto } from './dto/update-lease-listing.dto';

@Injectable()
export class LeaseListingService {
    constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

    async create(dealerId: string, dto: CreateLeaseListingDto) {
        try {
            const created = await this.prisma.leaseListing.create({
                data: {
                    dealerId,
                    year: dto.year,
                    make: dto.make,
                    model: dto.model,
                    trim: dto.trim,
                    monthlyPayment: dto.monthlyPayment,
                    dueAtSigning: dto.dueAtSigning,
                    leaseTermMonths: dto.leaseTermMonths,
                    mileagePerYear: dto.mileagePerYear,
                    dealsAvailable: dto.dealsAvailable,
                    description: dto.description,
                    photos: dto.photos || [],
                    disclaimer: dto.disclaimer,
                    // Dealer-created listings should be active immediately (no admin approval required)
                    status: 'Active',
                },
            });

            // Notify seller and admins
            try {
                await this.notifications.createNotification({
                    recipientId: created.dealerId,
                    type: 'lease.create',
                    message: `Your lease listing was created: ${created.make} ${created.model}`,
                    data: { leaseId: created.id },
                    actorId: created.dealerId,
                });
            } catch (e) {
                console.warn('Failed to create seller notification for lease listing', e);
            }

            try {
                await this.notifications.createNotification({
                    recipientRole: 'ADMIN',
                    type: 'lease.create',
                    message: `New lease listing by ${created.dealerId}: ${created.make} ${created.model}`,
                    data: { leaseId: created.id, dealerId: created.dealerId },
                    actorId: created.dealerId,
                });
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
                    monthlyPayment: dto.monthlyPayment,
                    dueAtSigning: dto.dueAtSigning,
                    leaseTermMonths: dto.leaseTermMonths,
                    mileagePerYear: dto.mileagePerYear,
                    dealsAvailable: dto.dealsAvailable,
                    description: dto.description,
                    photos: dto.photos || [],
                    disclaimer: dto.disclaimer,
                } as any,
            });

            // Notify broker and admins
            try {
                await this.notifications.createNotification({
                    recipientId: created.brokerId,
                    type: 'lease.create',
                    message: `Your lease listing was created: ${created.make} ${created.model}`,
                    data: { leaseId: created.id },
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
        return this.prisma.leaseListing.update({ where: { id }, data });
    }

    async delete(id: string) {
        return this.prisma.leaseListing.delete({ where: { id } });
    }

    async findAll(page: number = 1, limit: number = 12, filters?: any) {
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters) {
            if (filters.dealerId) where.dealerId = filters.dealerId;
            if (filters.makes && filters.makes.length > 0) where.make = { in: filters.makes };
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
        const where: any = {};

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
            makes: makes.map(m => ({ value: m.make, count: m._count.make })).filter(m => m.value),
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
