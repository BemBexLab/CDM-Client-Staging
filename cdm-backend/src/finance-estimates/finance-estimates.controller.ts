import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { FinanceEstimatesService } from './finance-estimates.service';
import { CreateFinanceEstimateDto } from './dto/create-finance-estimate.dto';

@Controller('finance-estimates')
export class FinanceEstimatesController {
  constructor(private readonly service: FinanceEstimatesService) {}

  @Post()
  async create(@Body() dto: CreateFinanceEstimateDto) {
    const created = await this.service.create(dto);
    return { success: true, data: created };
  }

  // Public endpoint to get estimates for a dealer (used by Dealer Portal frontend)
  @Get('dealer/:dealerId')
  async findByDealer(@Param('dealerId') dealerId: string) {
    const items = await this.service.findByDealer(dealerId);
    return { success: true, data: items };
  }

  // Admin endpoint: get all finance estimates
  @Get()
  async findAll() {
    const items = await this.service.findAll();
    return { success: true, data: items };
  }
}
