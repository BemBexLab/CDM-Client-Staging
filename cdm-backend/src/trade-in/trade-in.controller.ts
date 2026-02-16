import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { TradeInService } from './trade-in.service';
import { CreateTradeInDto } from './dto/create-trade-in.dto';

@Controller('trade-in')
export class TradeInController {
    constructor(private readonly tradeInService: TradeInService) { }

    @Post()
    async create(@Body() createTradeInDto: CreateTradeInDto) {
        return this.tradeInService.create(createTradeInDto);
    }

    @Get()
    async findAll() {
        return this.tradeInService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.tradeInService.findOne(id);
    }
}
