import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Controller()
export class LeaseConfigController {
    private readonly reservationFeeUsd = 200.0;

    constructor(private readonly prisma: PrismaService) { }

    // Public endpoint returning global lease config
    @Get('lease-config')
    async getPublicLeaseConfig() {
        const config = await this.prisma.globalLeaseConfig.findFirst({ orderBy: { updatedAt: 'desc' } });
        if (!config) return { contactNumber: '', reservePrice: this.reservationFeeUsd, disclaimer: '' };
        return {
            contactNumber: config.contactNumber || '',
            reservePrice: this.reservationFeeUsd,
            disclaimer: config.disclaimer || '',
        };
    }
}
