// src/users/users.service.ts
import { Injectable, InternalServerErrorException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, Role } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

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
    }) {
        // If this profile belongs to a dealer (seller), ensure we create/update dealer record only
        const isDealer = data.is_dealer === true || (data.role && String(data.role).toUpperCase() === 'SELLER');

        if (isDealer) {
            // If there is an accidental user record with same id, remove it to avoid duplicates
            try {
                const existingUser = await this.prisma.user.findUnique({ where: { id: data.id } });
                if (existingUser) {
                    await this.prisma.user.delete({ where: { id: data.id } });
                }
            } catch (e) {
                // swallow: deletion failure shouldn't block dealer upsert
            }

            const existingDealer = await this.prisma.dealer.findUnique({ where: { id: data.id } });
            const updateData: any = {
                email: data.email,
                name: data.name,
                lastLogin: new Date(),
            };
            if (data.phone !== undefined) updateData.phone = data.phone;
            if (data.profilePicture !== undefined) updateData.profilePicture = data.profilePicture;
            if (data.role !== undefined) updateData.role = data.role;

            if (existingDealer) {
                return this.prisma.dealer.update({ where: { id: data.id }, data: updateData });
            }

            // Create new dealer record (no password for Supabase-auth users)
            return this.prisma.dealer.create({
                data: {
                    id: data.id,
                    email: data.email,
                    name: data.name,
                    phone: data.phone,
                    password: '',
                    role: (data.role as any) || 'BUYER',
                    profilePicture: data.profilePicture || null,
                },
            });
        }

        // If this profile belongs to a broker, create/update broker record only
        const isBroker = data.is_broker === true || (data.role && String(data.role).toUpperCase() === 'BROKER');

        if (isBroker) {
            // If there is an accidental user record with same id, remove it to avoid duplicates
            try {
                const existingUser = await this.prisma.user.findUnique({ where: { id: data.id } });
                if (existingUser) {
                    await this.prisma.user.delete({ where: { id: data.id } });
                }
            } catch (e) {
                // swallow: deletion failure shouldn't block broker upsert
            }

            const existingBroker = await this.prisma.broker.findUnique({ where: { id: data.id } });
            const updateData: any = {
                email: data.email,
                name: data.name,
                lastLogin: new Date(),
            };
            if (data.phone !== undefined) updateData.phone = data.phone;
            if (data.profilePicture !== undefined) updateData.profilePicture = data.profilePicture;
            if (data.role !== undefined) {
                const normalizedRole = String(data.role).toUpperCase();
                if ((Object.values(Role) as string[]).includes(normalizedRole)) {
                    updateData.role = normalizedRole as any;
                } else if (normalizedRole === 'BROKER') {
                    // Fallback if enum not yet in client
                    updateData.role = 'BROKER' as any;
                }
            }

            if (existingBroker) {
                return this.prisma.broker.update({ where: { id: data.id }, data: updateData });
            }

            // Create new broker record (no password for Supabase-auth users)
            let brokerRole: any = (data.role as any) || 'BUYER';
            if (data.role) {
                const normalizedRole = String(data.role).toUpperCase();
                if ((Object.values(Role) as string[]).includes(normalizedRole)) {
                    brokerRole = normalizedRole;
                } else if (normalizedRole === 'BROKER') {
                    brokerRole = 'BROKER' as any;
                }
            }

            return this.prisma.broker.create({
                data: {
                    id: data.id,
                    email: data.email,
                    name: data.name,
                    phone: data.phone,
                    password: '',
                    role: brokerRole,
                    profilePicture: data.profilePicture || null,
                },
            });
        }

        // Regular (non-dealer) user upsert
        const existing = await this.findById(data.id);
        if (existing) {
            const updateData: any = {
                email: data.email,
                name: data.name,
                lastLogin: new Date(),
            };
            if (data.phone !== undefined) updateData.phone = data.phone;
            if (data.role !== undefined) updateData.role = data.role;
            if (data.profilePicture !== undefined) updateData.profilePicture = data.profilePicture;

            return this.prisma.user.update({ where: { id: data.id }, data: updateData });
        }

        return this.prisma.user.create({
            data: {
                id: data.id,
                email: data.email,
                name: data.name,
                phone: data.phone,
                password: '',
                role: (data.role as any) || 'BUYER',
                profilePicture: data.profilePicture || null,
            },
        });
    }

    // Promote a regular user to a dealer (seller) by moving the record between tables
    async promoteToDealer(id: string) {
        const user = await this.findById(id);
        if (!user) throw new NotFoundException('User not found');

        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const createdDealer = await tx.dealer.create({
                    data: {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        password: user.password || '',
                        phone: user.phone,
                        profilePicture: user.profilePicture || null,
                        role: 'SELLER',
                    },
                });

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
