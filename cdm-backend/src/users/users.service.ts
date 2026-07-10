// src/users/users.service.ts
import { Injectable, InternalServerErrorException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, Role } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    private normalizeRole(role?: string): Role {
        const normalized = String(role || 'BUYER').toUpperCase();
        if ((Object.values(Role) as string[]).includes(normalized)) {
            return normalized as Role;
        }
        return Role.BUYER;
    }

    // Create a regular user (buyer/admin)
    async createUser(data: {
        id?: string;
        email: string;
        name: string;
        password: string;
        phone?: string | null;
        zipCode?: string | null;
        role?: string;
        profilePicture?: string | null;
    }) {
        try {
            const createData: any = {
                email: data.email,
                name: data.name,
                password: data.password,
                phone: data.phone,
                profilePicture: data.profilePicture || null,
            };
            if (data.id) createData.id = data.id;
            if (data.role) createData.role = data.role;
            if (data.zipCode) createData.zip = data.zipCode;

            return await this.prisma.user.create({ data: createData });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                const fields = (error.meta?.target as string[]) || [];
                if (fields.includes('email')) {
                    throw new InternalServerErrorException('Email is already taken');
                }
                if (fields.includes('phone')) {
                    throw new InternalServerErrorException('Phone number is already taken');
                }
                throw new InternalServerErrorException('Email or phone is already taken');
            }
            throw new InternalServerErrorException('Failed to create user');
        }
    }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    async findById(id: string) {
        return this.prisma.user.findUnique({ where: { id } });
    }

    async findAll(filter?: { role?: string }) {
        const where: any = {};
        if (filter?.role) where.role = filter.role;
        return this.prisma.user.findMany({ where });
    }

    // Returns users who are available to be invited by this dealer: buyers with no dealer_id or already linked to this dealer
    async findAvailableForDealer(dealerId: string) {
        return this.prisma.user.findMany({
            where: {
                role: 'BUYER',
                OR: [
                    { dealer_id: null },
                    { dealer_id: dealerId },
                ],
            },
        });
    }

    async isDealer(id: string) {
        const d = await this.prisma.dealer.findUnique({ where: { id } });
        return !!d;
    }

    async countByRole(role: string) {
        try {
            return await this.prisma.user.count({ where: { role: role as any } });
        } catch (e) {
            // Fallback to raw query if Prisma validation fails
            const res = await this.prisma.$queryRawUnsafe<{ count: number }[]>(
                `SELECT COUNT(*)::int as count FROM users WHERE role::text = $1`,
                role
            );
            return res[0]?.count ?? 0;
        }
    }

    async deleteUser(id: string) {
        // throws if not found
        await this.prisma.user.delete({ where: { id } });
        return { ok: true };
    }

    // Upsert profile synced from Supabase auth (no password)
    async upsertProfile(data: {
        id: string;
        email: string;
        name: string;
        phone?: string | null;
        role?: string;
        is_dealer?: boolean;
        is_broker?: boolean;
        profilePicture?: string | null;
        leadEmail?: string | null;
    }) {
        if (!data.email) {
            throw new BadRequestException('Email is required to create a profile');
        }

        if (!data.name) {
            throw new BadRequestException('Name is required to create a profile');
        }

        const normalizedRole = this.normalizeRole(data.role);
        // Existing broker/dealer records should win over metadata so migrated
        // accounts do not get recreated as regular users on every login.
        const [existingBrokerById, existingBrokerByEmail, existingDealerById, existingDealerByEmail, existingUserById, existingUserByEmail] = await Promise.all([
            this.prisma.broker.findUnique({ where: { id: data.id } }),
            data.email ? this.prisma.broker.findUnique({ where: { email: data.email } }) : Promise.resolve(null),
            this.prisma.dealer.findUnique({ where: { id: data.id } }),
            data.email ? this.prisma.dealer.findUnique({ where: { email: data.email } }) : Promise.resolve(null),
            this.prisma.user.findUnique({ where: { id: data.id } }),
            data.email ? this.prisma.user.findUnique({ where: { email: data.email } }) : Promise.resolve(null),
        ]);

        const existingBroker = existingBrokerById || existingBrokerByEmail;
        const existingDealer = existingDealerById || existingDealerByEmail;
        const existingUser = existingUserById || existingUserByEmail;

        return this.prisma.$transaction(async (tx) => {
            // Broker accounts take precedence over dealer/user fallbacks so a
            // stale buyer row cannot shadow a migrated broker.
            if (existingBroker) {
                const existingBrokerLeadEmail = existingBroker.leadEmail?.trim();
                const shouldBackfillLeadEmail =
                    !existingBrokerLeadEmail ||
                    existingBrokerLeadEmail.toLowerCase() === 'leads@cardealmarketplace.com';

                const updatedBroker = await tx.broker.update({
                    where: { id: existingBroker.id },
                    data: {
                        email: data.email,
                        name: data.name,
                        lastLogin: new Date(),
                        ...(data.phone !== undefined ? { phone: data.phone } : {}),
                        ...(data.profilePicture !== undefined ? { profilePicture: data.profilePicture } : {}),
                        ...(shouldBackfillLeadEmail
                            ? { leadEmail: data.leadEmail?.trim() || data.email }
                            : {}),
                    },
                });

                if (existingUser && existingUser.id !== updatedBroker.id) {
                    await tx.user.deleteMany({
                        where: {
                            OR: [
                                { id: updatedBroker.id },
                                { email: data.email },
                            ],
                        },
                    });
                } else {
                    await tx.user.deleteMany({ where: { id: updatedBroker.id } });
                }

                return updatedBroker;
            }

            if (existingDealer) {
                const updatedDealer = await tx.dealer.update({
                    where: { id: existingDealer.id },
                    data: {
                        email: data.email,
                        name: data.name,
                        lastLogin: new Date(),
                        ...(data.phone !== undefined ? { phone: data.phone } : {}),
                        ...(data.profilePicture !== undefined ? { profilePicture: data.profilePicture } : {}),
                    },
                });

                if (existingUser) {
                    await tx.user.deleteMany({
                        where: {
                            OR: [
                                { id: updatedDealer.id },
                                { email: data.email },
                            ],
                        },
                    });
                }

                return updatedDealer;
            }

            if (existingUser) {
                return tx.user.update({
                    where: { id: existingUser.id },
                    data: {
                        email: data.email,
                        name: data.name,
                        lastLogin: new Date(),
                        ...(data.phone !== undefined ? { phone: data.phone } : {}),
                        ...(data.profilePicture !== undefined ? { profilePicture: data.profilePicture } : {}),
                    },
                });
            }

            if (data.is_broker === true || normalizedRole === Role.BROKER) {
                return tx.broker.create({
                    data: {
                        id: data.id,
                        email: data.email,
                        name: data.name,
                        phone: data.phone,
                        password: '',
                        role: Role.BROKER,
                        profilePicture: data.profilePicture || null,
                        leadEmail: data.leadEmail?.trim() || data.email,
                    },
                });
            }

            if (data.is_dealer === true || normalizedRole === Role.SELLER) {
                return tx.dealer.create({
                    data: {
                        id: data.id,
                        email: data.email,
                        name: data.name,
                        phone: data.phone,
                        password: '',
                        role: Role.SELLER,
                        profilePicture: data.profilePicture || null,
                    },
                });
            }

            return tx.user.create({
                data: {
                    id: data.id,
                    email: data.email,
                    name: data.name,
                    phone: data.phone,
                    password: '',
                    role: normalizedRole,
                    profilePicture: data.profilePicture || null,
                },
            });
        });
    }

    // Promote a regular user to a dealer (seller) by moving the record between tables
    async promoteToDealer(id: string) {
        const user = await this.findById(id);
        if (!user) throw new NotFoundException('User not found');

        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const existingDealer = await tx.dealer.findUnique({ where: { id } });
                const existingBroker = await tx.broker.findUnique({ where: { id } });
                const password = user.password || existingDealer?.password || existingBroker?.password || '';

                const dealerData = {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    password,
                    phone: user.phone,
                    profilePicture: user.profilePicture || existingDealer?.profilePicture || existingBroker?.profilePicture || null,
                    zip: user.zip || existingDealer?.zip || existingBroker?.zip || null,
                    role: Role.SELLER,
                };

                const createdDealer = existingDealer
                    ? await tx.dealer.update({
                        where: { id },
                        data: dealerData,
                    })
                    : await tx.dealer.create({ data: dealerData });

                await tx.user.delete({ where: { id } });
                return createdDealer;
            });

            return result;
        } catch (error) {
            throw new InternalServerErrorException('Failed to promote user to dealer');
        }
    }

    // Update role field for an existing user record
    async updateRole(id: string, role: string) {
        const existing = await this.findById(id);
        if (!existing) throw new NotFoundException('User not found');
        return this.prisma.user.update({ where: { id }, data: { role: role as any } });
    }

}
