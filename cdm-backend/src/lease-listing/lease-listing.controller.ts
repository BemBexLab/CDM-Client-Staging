import {
    Controller,
    Post,
    Body,
    UseGuards,
    Req,
    Get,
    Param,
    Delete,
    Patch,
    ForbiddenException,
    BadRequestException,
    NotFoundException,
    Query,
    Header,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { LeaseListingService } from './lease-listing.service';
import { DealerService } from '../dealer/dealer.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateLeaseListingDto } from './dto/create-lease-listing.dto';
import { UpdateLeaseListingDto } from './dto/update-lease-listing.dto';

@Controller('lease-listing')
export class LeaseListingController {
    constructor(
        private readonly leaseListingService: LeaseListingService,
        private readonly dealerService: DealerService,
    ) { }

    @Post()
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'ADMIN', 'BUYER')
    async create(@Body() dto: CreateLeaseListingDto, @Req() req: any) {
        const requester = await this.dealerService.findById(req.user.id);
        const requesterRole = (requester?.role || '').toString().toUpperCase();

        let dealerIdToUse = req.user.id;

        if (requesterRole === 'ADMIN') {
            if (!dto.dealerId) {
                throw new BadRequestException('dealerId is required when creating a lease listing as admin');
            }
            const targetDealer = await this.dealerService.findById(dto.dealerId);
            if (!targetDealer) throw new BadRequestException('Target dealer not found');
            if ((targetDealer.role || '').toString().toUpperCase() !== 'SELLER') {
                throw new BadRequestException('Target user is not a seller');
            }
            dealerIdToUse = dto.dealerId;
        } else if (!requester) {
            const buyerDealerId = await this.leaseListingService.getDealerIdForBuyer(req.user.id);
            if (!buyerDealerId) {
                throw new ForbiddenException('You must be linked to a dealer to create listings');
            }
            dealerIdToUse = buyerDealerId;
        }

        return this.leaseListingService.create(dealerIdToUse, dto);
    }

    @Get('my-lease-listings')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'BUYER')
    async getDealerLeaseListings(@Req() req: any) {
        const dealer = await this.dealerService.findById(req.user.id);
        if (dealer) {
            return this.leaseListingService.findByDealer(req.user.id);
        }

        const buyerDealerId = await this.leaseListingService.getDealerIdForBuyer(req.user.id);
        if (!buyerDealerId) {
            throw new ForbiddenException('You must be linked to a dealer to view listings');
        }
        return this.leaseListingService.findByDealer(buyerDealerId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        const listing = await this.leaseListingService.findOne(id);
        if (!listing) {
            throw new NotFoundException('Lease listing not found');
        }
        return listing;
    }

    @Get()
    @Header('Cache-Control', 'public, max-age=60, s-maxage=60, stale-while-revalidate=120')
    @Header('CDN-Cache-Control', 'max-age=60')
    findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('dealerId') dealerId?: string,
        @Query('makes') makes?: string,
        @Query('models') models?: string,
        @Query('minYear') minYear?: string,
        @Query('maxYear') maxYear?: string,
        @Query('minMonthlyPayment') minMonthlyPayment?: string,
        @Query('maxMonthlyPayment') maxMonthlyPayment?: string,
    ) {
        const pageNum = page ? parseInt(page, 10) : 1;
        const limitNum = limit ? parseInt(limit, 10) : 12;

        const filters: any = {};
        if (dealerId) filters.dealerId = dealerId;
        if (makes) filters.makes = makes.split(',').map(s => s.trim()).filter(Boolean);
        if (models) filters.models = models.split(',').map(s => s.trim()).filter(Boolean);
        if (minYear) filters.minYear = parseInt(minYear, 10);
        if (maxYear) filters.maxYear = parseInt(maxYear, 10);
        if (minMonthlyPayment) filters.minMonthlyPayment = parseFloat(minMonthlyPayment);
        if (maxMonthlyPayment) filters.maxMonthlyPayment = parseFloat(maxMonthlyPayment);

        return this.leaseListingService.findAll(pageNum, limitNum, Object.keys(filters).length > 0 ? filters : undefined);
    }

    @Get('filter-options')
    @Header('Cache-Control', 'public, max-age=300, s-maxage=300')
    getFilterOptions() {
        return this.leaseListingService.getFilterOptions();
    }

    @Patch(':id')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'ADMIN', 'BUYER')
    async update(@Param('id') id: string, @Body() dto: UpdateLeaseListingDto, @Req() req: any) {
        const listing = await this.leaseListingService.findOne(id);

        if (!listing) {
            throw new NotFoundException('Lease listing not found');
        }

        const dealer = await this.dealerService.findById(req.user.id);
        const role = (dealer?.role || '').toString().toUpperCase();
        if (role === 'ADMIN' || listing.dealerId === req.user.id) {
            return this.leaseListingService.update(id, dto);
        }

        const isLinked = await this.leaseListingService.isLinkedBuyer(req.user.id, listing.dealerId);
        if (!isLinked) {
            throw new ForbiddenException('You are not allowed to update this listing.');
        }

        return this.leaseListingService.update(id, dto);
    }

    @Delete(':id')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'ADMIN', 'BUYER')
    async delete(@Param('id') id: string, @Req() req: any) {
        const listing = await this.leaseListingService.findOne(id);

        if (!listing) {
            throw new NotFoundException('Lease listing not found');
        }

        const dealer = await this.dealerService.findById(req.user.id);
        const role = (dealer?.role || '').toString().toUpperCase();
        if (role === 'ADMIN' || listing.dealerId === req.user.id) {
            return this.leaseListingService.delete(id);
        }

        const isLinked = await this.leaseListingService.isLinkedBuyer(req.user.id, listing.dealerId);
        if (!isLinked) {
            throw new ForbiddenException('You are not allowed to delete this listing.');
        }

        return this.leaseListingService.delete(id);
    }
}
