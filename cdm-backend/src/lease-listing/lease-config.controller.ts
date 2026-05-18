import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Controller()
export class LeaseConfigController {
    constructor(private readonly prisma: PrismaService) { }

    // Public endpoint returning global lease config (contact number + reserve price)
    @Get('lease-config')
    async getPublicLeaseConfig() {
        const config = await this.prisma.globalLeaseConfig.findFirst({ orderBy: { updatedAt: 'desc' } });
        if (!config) return { contactNumber: '', reservePrice: 0 };
        return { contactNumber: config.contactNumber || '', reservePrice: config.reservePrice ?? 0 };
    }
}
