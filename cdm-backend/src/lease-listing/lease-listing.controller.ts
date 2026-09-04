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
import { BrokerService } from '../broker/broker.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateLeaseListingDto } from './dto/create-lease-listing.dto';
import { UpdateLeaseListingDto } from './dto/update-lease-listing.dto';

@Controller('lease-listing')
export class LeaseListingController {
    constructor(
        private readonly leaseListingService: LeaseListingService,
        private readonly dealerService: DealerService,
        private readonly brokerService: BrokerService,
    ) { }

    @Post()
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'ADMIN', 'BUYER', 'BROKER')
    async create(@Body() dto: CreateLeaseListingDto, @Req() req: any) {
        const dealerRequester = await this.dealerService.findById(req.user.id);
        const brokerRequester = await this.brokerService.findById(req.user.id);

        let dealerIdToUse = req.user.id;

        if (dealerRequester && (dealerRequester.role || '').toString().toUpperCase() === 'ADMIN') {
            if (!dto.dealerId) {
                throw new BadRequestException('dealerId is required when creating a lease listing as admin');
            }
            const targetDealer = await this.dealerService.findById(dto.dealerId);
            if (!targetDealer) throw new BadRequestException('Target dealer not found');
            if ((targetDealer.role || '').toString().toUpperCase() !== 'SELLER') {
                throw new BadRequestException('Target user is not a seller');
            }
            dealerIdToUse = dto.dealerId;
        } else if (brokerRequester) {
            // Broker creating a lease listing: create with broker ownership
            return this.leaseListingService.createForBroker(brokerRequester.id, dto);
        } else if (!dealerRequester) {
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
    @Roles('SELLER', 'BUYER', 'BROKER')
    async getDealerLeaseListings(@Req() req: any) {
        const dealer = await this.dealerService.findById(req.user.id);
        if (dealer) {
            return this.leaseListingService.findByDealer(req.user.id);
        }

        const broker = await this.brokerService.findById(req.user.id);
        if (broker) {
            return this.leaseListingService.findByBroker(req.user.id);
        }

        const buyerDealerId = await this.leaseListingService.getDealerIdForBuyer(req.user.id);
        if (!buyerDealerId) {
            throw new ForbiddenException('You must be linked to a dealer to view listings');
        }
        return this.leaseListingService.findByDealer(buyerDealerId);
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
        @Query('status') status?: string,
        @Query('minYear') minYear?: string,
        @Query('maxYear') maxYear?: string,
        @Query('minMonthlyPayment') minMonthlyPayment?: string,
        @Query('maxMonthlyPayment') maxMonthlyPayment?: string,
        @Query('maxDueAtSigning') maxDueAtSigning?: string,
        @Query('mileagePerYear') mileagePerYear?: string,
        @Query('maxMileagePerYear') maxMileagePerYear?: string,
        @Query('minLeaseTermMonths') minLeaseTermMonths?: string,
    ) {
        const pageNum = page ? parseInt(page, 10) : 1;
        const limitNum = limit ? parseInt(limit, 10) : 12;

        const filters: any = {};
        if (dealerId) filters.dealerId = dealerId;
        if (makes) filters.makes = makes.split(',').map(s => s.trim()).filter(Boolean);
        if (models) filters.models = models.split(',').map(s => s.trim()).filter(Boolean);
        // Default public listing results to only Active listings unless a status is explicitly provided
        if (status) filters.status = status;
        else filters.status = 'Active';
        if (minYear) filters.minYear = parseInt(minYear, 10);
        if (maxYear) filters.maxYear = parseInt(maxYear, 10);
        if (minMonthlyPayment) filters.minMonthlyPayment = parseFloat(minMonthlyPayment);
        if (maxMonthlyPayment) filters.maxMonthlyPayment = parseFloat(maxMonthlyPayment);
        if (maxDueAtSigning) filters.maxDueAtSigning = parseFloat(maxDueAtSigning);
        if (mileagePerYear) filters.mileagePerYear = parseInt(mileagePerYear, 10);
        if (maxMileagePerYear) filters.maxMileagePerYear = parseInt(maxMileagePerYear, 10);
        if (minLeaseTermMonths) filters.minLeaseTermMonths = parseInt(minLeaseTermMonths, 10);

        return this.leaseListingService.findAll(pageNum, limitNum, Object.keys(filters).length > 0 ? filters : undefined);
    }

    @Get('filter-options')
    @Header('Cache-Control', 'public, max-age=300, s-maxage=300')
    getFilterOptions() {
        return this.leaseListingService.getFilterOptions();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        const listing = await this.leaseListingService.findOne(id);
        if (!listing) {
            throw new NotFoundException('Lease listing not found');
        }
        return listing;
    }

    @Patch(':id')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'ADMIN', 'BUYER', 'BROKER')
    async update(@Param('id') id: string, @Body() dto: UpdateLeaseListingDto, @Req() req: any) {
        const listing = await this.leaseListingService.findOne(id);

        if (!listing) {
            throw new NotFoundException('Lease listing not found');
        }

        const dealer = await this.dealerService.findById(req.user.id);
        const broker = await this.brokerService.findById(req.user.id);

        const role = (dealer?.role || '').toString().toUpperCase();
        if (role === 'ADMIN' || listing.dealerId === req.user.id || listing.brokerId === req.user.id) {
            return this.leaseListingService.update(id, dto);
        }

        if (broker && listing.brokerId === broker.id) {
            return this.leaseListingService.update(id, dto);
        }

        if (!listing.dealerId) {
            // No dealer associated with this listing; only admins, owner broker, or linked buyers allowed above
            throw new ForbiddenException('You are not allowed to update this listing.');
        }

        const isLinked = await this.leaseListingService.isLinkedBuyer(req.user.id, listing.dealerId);
        if (!isLinked) {
            throw new ForbiddenException('You are not allowed to update this listing.');
        }

        return this.leaseListingService.update(id, dto);
    }

    @Delete(':id')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER', 'ADMIN', 'BUYER', 'BROKER')
    async delete(@Param('id') id: string, @Req() req: any) {
        const listing = await this.leaseListingService.findOne(id);

        if (!listing) {
            throw new NotFoundException('Lease listing not found');
        }

        const dealer = await this.dealerService.findById(req.user.id);
        const broker = await this.brokerService.findById(req.user.id);
        const role = (dealer?.role || '').toString().toUpperCase();

        if (role === 'ADMIN' || listing.dealerId === req.user.id || listing.brokerId === req.user.id) {
            return this.leaseListingService.delete(id);
        }

        if (broker && listing.brokerId === broker.id) {
            return this.leaseListingService.delete(id);
        }

        if (!listing.dealerId) {
            throw new ForbiddenException('You are not allowed to delete this listing.');
        }

        const isLinked = await this.leaseListingService.isLinkedBuyer(req.user.id, listing.dealerId);
        if (!isLinked) {
            throw new ForbiddenException('You are not allowed to delete this listing.');
        }

        return this.leaseListingService.delete(id);
    }
}
