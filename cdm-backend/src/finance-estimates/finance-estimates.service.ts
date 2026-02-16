import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateFinanceEstimateDto } from './dto/create-finance-estimate.dto';

@Injectable()
export class FinanceEstimatesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFinanceEstimateDto) {
    const created = await this.prisma.financeEstimate.create({
      data: {
        listingId: dto.listingId,
        dealerId: dto.dealerId ?? null,
        name: dto.name,
        email: dto.email,
        phone: dto.phone ?? null,
        postcode: dto.postcode ?? null,
        message: dto.message ?? null,
        carPrice: dto.carPrice,
        downPaymentAmount: dto.downPaymentAmount,
        downPaymentType: dto.downPaymentType,
        tradeInValue: dto.tradeInValue,
        amountOwed: dto.amountOwed,
        loanTermMonths: dto.loanTermMonths,
        creditScoreLabel: dto.creditScoreLabel,
        estimatedApr: dto.estimatedApr,
        monthlyPayment: dto.monthlyPayment,
      },
    });

    return created;
  }

  async findByDealer(dealerId: string) {
    return this.prisma.financeEstimate.findMany({
      where: { dealerId },
      orderBy: { createdAt: 'desc' },
      include: {
        listing: {
          include: { images: true },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.financeEstimate.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        listing: {
          include: { images: true },
        },
        dealer: true,
      },
    });
  }
}
