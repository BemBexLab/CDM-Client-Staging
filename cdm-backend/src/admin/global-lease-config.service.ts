import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class GlobalLeaseConfigService {
    constructor(private readonly prisma: PrismaService) { }

    async getConfig() {
        let config = await this.prisma.globalLeaseConfig.findFirst({
            orderBy: { updatedAt: 'desc' },
        });

        if (!config) {
            config = await this.prisma.globalLeaseConfig.create({
                data: {
                    contactNumber: '',
                    reservePrice: 0,
                    disclaimer: '',
                },
            });
        }

        return config;
    }

    async updateConfig(data: { contactNumber: string; reservePrice: number; disclaimer: string; updatedBy?: string | null }) {
        const existing = await this.prisma.globalLeaseConfig.findFirst({
            orderBy: { updatedAt: 'desc' },
        });

        const payload: any = {
            contactNumber: data.contactNumber,
            reservePrice: data.reservePrice,
            disclaimer: data.disclaimer,
            updatedBy: data.updatedBy || null,
        };

        if (!existing) {
            return this.prisma.globalLeaseConfig.create({ data: payload });
        }

        return this.prisma.globalLeaseConfig.update({ where: { id: existing.id }, data: payload });
    }
}
