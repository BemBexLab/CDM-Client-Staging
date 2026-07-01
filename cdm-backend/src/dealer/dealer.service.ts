import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UpdateDealerDto } from './dto/update-dealer.dto';
import { Prisma, Role } from '@prisma/client';

type CreateDealerInput = {
  id?: string;
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  zipCode?: string | null;
  role?: string;
  leadEmail?: string | null;
};

@Injectable()
export class DealerService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

  async createDealer(data: CreateDealerInput) {
    try {
      const createData: any = {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
      };

      // Add optional fields
      if (data.id) createData.id = data.id;
      if (data.role) createData.role = data.role;
      if (data.zipCode) createData.zip = data.zipCode;
      if (data.leadEmail) createData.leadEmail = data.leadEmail;
      // `isDealer` flag removed from schema; ignore if present

      const created = await this.prisma.dealer.create({ data: createData });

      // Notify admin about new registration (buyers and sellers)
      try {
        await this.notifications.createNotification({
          recipientRole: 'ADMIN',
          type: 'user.register',
          message: `${created.name || created.email} registered (${created.role})`,
          data: { userId: created.id, role: created.role },
          actorId: created.id,
        });
      } catch (e) {
        // swallow notification errors
        console.warn('Failed to create registration notification', e);
      }

      return created;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = (error.meta?.target as string[]) || [];
        if (fields.includes('email')) {
          throw new ConflictException('Email is already taken');
        }
        if (fields.includes('phone')) {
          throw new ConflictException('Phone number is already taken');
        }
        if (fields.includes('name')) {
          throw new ConflictException('Dealer name is already taken');
        }
        throw new ConflictException('Email, phone, or dealer name is already taken');
      }
      throw new InternalServerErrorException('Failed to create dealer');
    }
  }

  async findByEmail(email: string) {
    return this.prisma.dealer.findUnique({ where: { email } });
  }

  async findById(id: string) {
    if (!id) throw new Error('Dealer ID is undefined');
    return this.prisma.dealer.findUnique({ where: { id } });
  }

  async updateDealer(
    dealerId: string,
    updateData: Partial<{ name: string; phone: string; address?: string }>,
  ) {
    const existing = await this.findById(dealerId);
    if (!existing) throw new NotFoundException('Dealer not found');

    try {
      return await this.prisma.dealer.update({
        where: { id: dealerId },
        data: updateData,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = (error.meta?.target as string[]) || [];
        if (fields.includes('email')) {
          throw new ConflictException('Email is already taken');
        }
        if (fields.includes('phone')) {
          throw new ConflictException('Phone number is already taken');
        }
        if (fields.includes('name')) {
          throw new ConflictException('Dealer name is already taken');
        }
        throw new ConflictException('Email, phone, or dealer name is already taken');
      }
      throw new InternalServerErrorException('Failed to update profile');
    }
  }

  async updateProfile(dealerId: string, dto: UpdateDealerDto) {
    const existing = await this.findById(dealerId);
    if (!existing) throw new NotFoundException('Dealer not found');

    try {
      return await this.prisma.dealer.update({
        where: { id: dealerId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
          ...(dto.profileImage !== undefined ? { profilePicture: dto.profileImage } : {}),
          ...(dto.fakePhone !== undefined ? { fakePhone: dto.fakePhone } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.address !== undefined ? { adress: dto.address } : {}),
          ...(dto.zip !== undefined ? { zip: dto.zip } : {}),
          ...(dto.leadEmail !== undefined ? { leadEmail: dto.leadEmail } : {}),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = (error.meta?.target as string[]) || [];
        if (fields.includes('email')) {
          throw new ConflictException('Email is already taken');
        }
        if (fields.includes('phone')) {
          throw new ConflictException('Phone number is already taken');
        }
        if (fields.includes('name')) {
          throw new ConflictException('Dealer name is already taken');
        }
        throw new ConflictException('Email, phone, or dealer name is already taken');
      }
      throw new InternalServerErrorException('Failed to update profile');
    }
  }

  // ----------------------------
  // PUBLIC: Fetch dealer by ID with listings
  // ----------------------------
  async findByIdWithListings(id: string) {
    return this.prisma.dealer.findUnique({
      where: { id },
      include: {
        listings: {
          where: { status: 'Active' }, // Only include Active listings for public access
          include: { images: { orderBy: { sortOrder: 'asc' } } }
        }
      },
    });
  }

  // Admin: list all dealers (optionally filter by role)
  async findAll(filter?: { role?: string }) {
    const where: any = {};
    if (filter?.role) where.role = filter.role;
    return this.prisma.dealer.findMany({ where });
  }

  async countByRole(role: Role | string) {
    try {
      return await this.prisma.dealer.count({ where: { role: role as any } });
    } catch (e) {
      // Fallback to raw query if Prisma validation fails
      const res = await this.prisma.$queryRawUnsafe<{ count: number }[]>(
        `SELECT COUNT(*)::int as count FROM dealers WHERE role::text = $1`,
        role
      );
      return res[0]?.count ?? 0;
    }
  }

  // Admin: delete a dealer by id
  async deleteDealer(id: string) {
    const existing = await this.findById(id);
    if (!existing) throw new NotFoundException('Dealer not found');

    try {
      // Delete dealer record. If there are cascade constraints, Prisma will handle them according to schema.
      await this.prisma.dealer.delete({ where: { id } });
      return { ok: true };
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete dealer');
    }
  }

  // Demote a dealer to a regular user (buyer) by moving the record between tables
  async demoteToUser(id: string) {
    const dealer = await this.findById(id);
    if (!dealer) throw new NotFoundException('Dealer not found');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const existingUser = await tx.user.findUnique({ where: { id } });
        const existingBroker = await tx.broker.findUnique({ where: { id } });
        const password = dealer.password || existingUser?.password || existingBroker?.password || '';

        const userData = {
          id: dealer.id,
          email: dealer.email,
          name: dealer.name,
          password,
          phone: dealer.phone,
          profilePicture: dealer.profilePicture || existingUser?.profilePicture || existingBroker?.profilePicture || null,
          zip: dealer.zip || existingUser?.zip || existingBroker?.zip || null,
          role: Role.BUYER,
        };

        const createdUser = existingUser
          ? await tx.user.update({
            where: { id },
            data: userData,
          })
          : await tx.user.create({ data: userData });

        await tx.dealer.delete({ where: { id } });
        return createdUser;
      });

      return result;
    } catch (error) {
      throw new InternalServerErrorException('Failed to demote dealer to user');
    }
  }

  // Update role field for an existing dealer record
  async updateRole(id: string, role: string) {
    const existing = await this.findById(id);
    if (!existing) throw new NotFoundException('Dealer not found');
    return this.prisma.dealer.update({ where: { id }, data: { role: role as any } });
  }

}
