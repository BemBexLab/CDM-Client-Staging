import { Module } from '@nestjs/common';
import { FinanceEstimatesService } from './finance-estimates.service';
import { FinanceEstimatesController } from './finance-estimates.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [FinanceEstimatesController],
  providers: [FinanceEstimatesService, PrismaService],
})
export class FinanceEstimatesModule {}
