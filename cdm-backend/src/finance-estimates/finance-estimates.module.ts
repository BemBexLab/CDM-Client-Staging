import { Module } from '@nestjs/common';
import { FinanceEstimatesService } from './finance-estimates.service';
import { FinanceEstimatesController } from './finance-estimates.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [FinanceEstimatesController],
  providers: [FinanceEstimatesService],
})
export class FinanceEstimatesModule {}
