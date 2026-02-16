import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';

@Injectable()
export class ContactService {
    constructor(private prisma: PrismaService) { }

    async create(dto: CreateContactDto) {
        try {
            const contact = await this.prisma.contact.create({
                data: {
                    firstName: dto.firstName,
                    lastName: dto.lastName || null,
                    phone: dto.phone || null,
                    email: dto.email,
                    message: dto.message,
                },
            });
            return contact;
        } catch (error) {
            console.error('Failed to create contact', error);
            throw new InternalServerErrorException('Failed to create contact');
        }
    }

    async findAll() {
        try {
            return await this.prisma.contact.findMany({
                orderBy: { createdAt: 'desc' },
            });
        } catch (error) {
            console.error('Failed to fetch contacts', error);
            throw new InternalServerErrorException('Failed to fetch contacts');
        }
    }

    async update(id: string, dto: Partial<{ firstName: string; lastName: string | null; phone: string | null; email: string; message: string; }>) {
        try {
            return await this.prisma.contact.update({
                where: { id },
                data: {
                    ...(dto.firstName !== undefined ? { firstName: dto.firstName } : {}),
                    ...(dto.lastName !== undefined ? { lastName: dto.lastName } : {}),
                    ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
                    ...(dto.email !== undefined ? { email: dto.email } : {}),
                    ...(dto.message !== undefined ? { message: dto.message } : {}),
                },
            });
        } catch (error) {
            console.error('Failed to update contact', error);
            throw new InternalServerErrorException('Failed to update contact');
        }
    }

    async remove(id: string) {
        try {
            await this.prisma.contact.delete({ where: { id } });
            return { ok: true };
        } catch (error) {
            console.error('Failed to delete contact', error);
            throw new InternalServerErrorException('Failed to delete contact');
        }
    }
}
