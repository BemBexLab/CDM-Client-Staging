import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UpdateBrokerDto } from './dto/update-broker.dto';
import { Prisma, Role } from '@prisma/client';

type CreateBrokerInput = {
  id?: string;
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  zipCode?: string | null;
  role?: string;
  leadEmail?: string | null;
  brokerListingLimit?: number | null;
};

@Injectable()
export class BrokerService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

  async createBroker(data: CreateBrokerInput) {
    try {
      const resolvedLeadEmail = data.leadEmail?.trim() || data.email;
      const createData: any = {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        leadEmail: resolvedLeadEmail,
      };

      if (data.brokerListingLimit !== undefined && data.brokerListingLimit !== null) {
        createData.brokerListingLimit = data.brokerListingLimit;
      }

      if (data.id) createData.id = data.id;
      if (data.role) {
        const normalizedRole = String(data.role).toUpperCase();
        // Map to Role enum if valid, including the now-added BROKER
        if ((Object.values(Role) as string[]).includes(normalizedRole)) {
          createData.role = normalizedRole as any;
        } else if (normalizedRole === 'BROKER') {
          // Fallback if enum wasn't updated in client but is in schema
          createData.role = 'BROKER' as any;
        }
      }
      if (data.zipCode) createData.zip = data.zipCode;
      const created = await this.prisma.broker.create({ data: createData });

      try {
        await this.notifications.createNotification({
          recipientRole: 'ADMIN',
          type: 'broker.register',
          message: `${created.name || created.email} registered (BROKER)`,
          data: { userId: created.id, role: created.role },
          actorId: created.id,
        });
      } catch (e) {
        console.warn('Failed to create registration notification for broker', e);
      }

      return created;
    } catch (error) {
      console.error('BrokerService.createBroker error:', error);
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = (error.meta?.target as string[]) || [];
        if (fields.includes('email')) {
          throw new ConflictException('Email is already taken');
        }
        if (fields.includes('phone')) {
          throw new ConflictException('Phone number is already taken');
        }
        if (fields.includes('name')) {
          throw new ConflictException('Broker name is already taken');
        }
        throw new ConflictException('Email, phone, or broker name is already taken');
      }
      throw new InternalServerErrorException('Failed to create broker');
    }
  }

  async promoteToBroker(id: string, leadEmail?: string | null) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const existingBroker = await tx.broker.findUnique({ where: { id } });
        const existingDealer = await tx.dealer.findUnique({ where: { id } });
        const password = user.password || existingBroker?.password || existingDealer?.password || '';
        const existingBrokerLeadEmail = existingBroker?.leadEmail?.trim();
        const existingDealerLeadEmail = existingDealer?.leadEmail?.trim();
        const isPlaceholderLeadEmail = (value?: string | null) =>
          !value || value.toLowerCase() === 'leads@cardealmarketplace.com';

        const brokerData = {
          id: user.id,
          email: user.email,
          name: user.name,
          password,
          phone: user.phone,
          profilePicture: user.profilePicture || existingBroker?.profilePicture || existingDealer?.profilePicture || null,
          zip: user.zip || existingBroker?.zip || existingDealer?.zip || null,
          leadEmail:
            leadEmail?.trim() ||
            (!isPlaceholderLeadEmail(existingBrokerLeadEmail) ? existingBrokerLeadEmail : '') ||
            (!isPlaceholderLeadEmail(existingDealerLeadEmail) ? existingDealerLeadEmail : '') ||
            user.email ||
            'leads@cardealmarketplace.com',
          role: Role.BROKER,
          brokerListingLimit: existingBroker?.brokerListingLimit ?? 5,
        };

        const createdBroker = existingBroker
          ? await tx.broker.update({
            where: { id },
            data: brokerData,
          })
          : await tx.broker.create({ data: brokerData });

        await tx.user.delete({ where: { id } });
        return createdBroker;
      });

      return result;
    } catch (error) {
      throw new InternalServerErrorException('Failed to promote user to broker');
    }
  }

  async demoteToUser(id: string) {
    const broker = await this.findById(id);
    if (!broker) throw new NotFoundException('Broker not found');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const existingUser = await tx.user.findUnique({ where: { id } });
        const existingDealer = await tx.dealer.findUnique({ where: { id } });
        const password = broker.password || existingUser?.password || existingDealer?.password || '';

        const userData = {
          id: broker.id,
          email: broker.email,
          name: broker.name,
          password,
          phone: broker.phone,
          profilePicture: broker.profilePicture || existingUser?.profilePicture || existingDealer?.profilePicture || null,
          zip: broker.zip || existingUser?.zip || existingDealer?.zip || null,
          role: Role.BUYER,
        };

        const createdUser = existingUser
          ? await tx.user.update({
            where: { id },
            data: userData,
          })
          : await tx.user.create({ data: userData });

        await tx.broker.delete({ where: { id } });
        return createdUser;
      });

      return result;
    } catch (error) {
      throw new InternalServerErrorException('Failed to demote broker to user');
    }
  }

  async findByEmail(email: string) {
    return this.prisma.broker.findUnique({ where: { email } });
  }

  async findById(id: string) {
    if (!id) throw new Error('Broker ID is undefined');
    return this.prisma.broker.findUnique({ where: { id } });
  }

  async updateBroker(brokerId: string, updateData: Partial<{ name: string; phone: string; address?: string }>) {
    const existing = await this.findById(brokerId);
    if (!existing) throw new NotFoundException('Broker not found');

    try {
      return await this.prisma.broker.update({ where: { id: brokerId }, data: updateData });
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
          throw new ConflictException('Broker name is already taken');
        }
        throw new ConflictException('Email, phone, or broker name is already taken');
      }
      throw new InternalServerErrorException('Failed to update broker');
    }
  }

  async updateProfile(brokerId: string, dto: UpdateBrokerDto) {
    const existing = await this.findById(brokerId);
    if (!existing) throw new NotFoundException('Broker not found');

    try {
      return await this.prisma.broker.update({
        where: { id: brokerId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
          ...(dto.profileImage !== undefined ? { profilePicture: dto.profileImage } : {}),
          ...(dto.fakePhone !== undefined ? { fakePhone: dto.fakePhone } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.address !== undefined ? { adress: dto.address } : {}),
          ...(dto.zip !== undefined ? { zip: dto.zip } : {}),
          ...(dto.leadEmail !== undefined ? { leadEmail: dto.leadEmail } : {}),
          ...(dto.brokerListingLimit !== undefined ? { brokerListingLimit: dto.brokerListingLimit } : {}),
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
          throw new ConflictException('Broker name is already taken');
        }
        throw new ConflictException('Email, phone, or broker name is already taken');
      }
      throw new InternalServerErrorException('Failed to update profile');
    }
  }

  async findByIdWithListings(id: string) {
    return this.prisma.broker.findUnique({
      where: { id },
      include: {
        leaseListings: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async findAll(filter?: { role?: string }) {
    const where: any = {};
    if (filter?.role) where.role = filter.role;
    return this.prisma.broker.findMany({ where });
  }

  async updateRole(id: string, role: string) {
    const existing = await this.findById(id);
    if (!existing) throw new NotFoundException('Broker not found');
    return this.prisma.broker.update({ where: { id }, data: { role: role as any } });
  }

  async countByRole(role: Role | string) {
    try {
      return await this.prisma.broker.count({ where: { role: role as any } });
    } catch (e) {
      // Fallback to raw query if Prisma validation fails (e.g. new enum value not yet in client)
      const res = await this.prisma.$queryRawUnsafe<{ count: number }[]>(
        `SELECT COUNT(*)::int as count FROM brokers WHERE role::text = $1`,
        role
      );
      return res[0]?.count ?? 0;
    }
  }

  async deleteBroker(id: string) {
    const existing = await this.findById(id);
    if (!existing) throw new NotFoundException('Broker not found');

    try {
      await this.prisma.broker.delete({ where: { id } });
      return { ok: true };
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete broker');
    }
  }
}
