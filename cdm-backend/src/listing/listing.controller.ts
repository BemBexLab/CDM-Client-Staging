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
  Header,
  Query,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { ListingService } from './listing.service';
import { DealerService } from '../dealer/dealer.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

@Controller('listing')
export class ListingController {
  constructor(
    private readonly listingService: ListingService,
    private readonly dealerService: DealerService,
  ) { }

  @Post()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN', 'BUYER')
  async create(@Body() dto: CreateListingDto, @Req() req: any) {
    const requester = await this.dealerService.findById(req.user.id);
    const requesterRole = (requester?.role || '').toString().toUpperCase();

    let dealerIdToUse = req.user.id;

    if (requesterRole === 'ADMIN') {
      // Admin must specify target dealerId in the payload
      if (!dto.dealerId) {
        throw new BadRequestException('dealerId is required when creating a listing as admin');
      }
      // verify dealer exists and is a SELLER
      const targetDealer = await this.dealerService.findById(dto.dealerId);
      if (!targetDealer) throw new BadRequestException('Target dealer not found');
      if ((targetDealer.role || '').toString().toUpperCase() !== 'SELLER') {
        throw new BadRequestException('Target user is not a seller');
      }
      dealerIdToUse = dto.dealerId;
    } else if (!requester) {
      // Check if user is a linked buyer
      const buyerDealerId = await this.listingService.getDealerIdForBuyer(req.user.id);
      if (!buyerDealerId) {
        throw new ForbiddenException('You must be linked to a dealer to create listings');
      }
      dealerIdToUse = buyerDealerId;
    }

    return this.listingService.create(dealerIdToUse, dto);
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
    @Query('conditions') conditions?: string,
    @Query('engines') engines?: string,
    @Query('bodyTypes') bodyTypes?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('minMileage') minMileage?: string,
    @Query('maxMileage') maxMileage?: string,
    @Query('minYear') minYear?: string,
    @Query('maxYear') maxYear?: string,
    @Query('lat') lat?: string,
    @Query('lon') lon?: string,
    @Query('radius') radius?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 12;

    // Parse filter arrays (comma-separated strings)
    const filters: any = {};
    if (dealerId) filters.dealerId = dealerId;
    if (makes) filters.makes = makes.split(',').map(s => s.trim()).filter(Boolean);
    if (models) filters.models = models.split(',').map(s => s.trim()).filter(Boolean);
    if (conditions) filters.conditions = conditions.split(',').map(s => s.trim()).filter(Boolean);
    if (engines) filters.engines = engines.split(',').map(s => s.trim()).filter(Boolean);
    if (bodyTypes) filters.bodyTypes = bodyTypes.split(',').map(s => s.trim()).filter(Boolean);
    if (minPrice) filters.minPrice = parseFloat(minPrice);
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
    if (minMileage) filters.minMileage = parseInt(minMileage, 10);
    if (maxMileage) filters.maxMileage = parseInt(maxMileage, 10);
    if (minYear) filters.minYear = parseInt(minYear, 10);
    if (maxYear) filters.maxYear = parseInt(maxYear, 10);
    if (lat) filters.lat = parseFloat(lat);
    if (lon) filters.lon = parseFloat(lon);
    if (radius) filters.radius = parseFloat(radius);

    return this.listingService.findAll(pageNum, limitNum, Object.keys(filters).length > 0 ? filters : undefined);
  }

  @Get('filter-options')
  @Header('Cache-Control', 'public, max-age=300, s-maxage=300')
  getFilterOptions(@Query('conditions') conditions?: string) {
    const conditionsArray = conditions
      ? conditions.split(',').map(s => s.trim()).filter(Boolean)
      : undefined;
    return this.listingService.getFilterOptions(conditionsArray);
  }

  @Get('my-listings')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'BUYER')
  async getDealerListings(@Req() req: any) {
    const dealer = await this.dealerService.findById(req.user.id);
    if (dealer) {
      // User is a dealer/seller
      return this.listingService.findByDealer(req.user.id);
    }
    // Check if user is a linked buyer
    const buyerDealerId = await this.listingService.getDealerIdForBuyer(req.user.id);
    if (!buyerDealerId) {
      throw new ForbiddenException('You must be linked to a dealer to view listings');
    }
    return this.listingService.findByDealer(buyerDealerId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    // Use findOne() which filters by Active status for public access
    const listing = await this.listingService.findOne(id);
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return listing;
  }

  @Patch(':id')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN', 'BUYER')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateListingDto,
    @Req() req: any
  ) {
    const listing = await this.listingService.findOneById(id);

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    // Allow ADMIN to update any listing; SELLERs must own it
    const dealer = await this.dealerService.findById(req.user.id);
    const role = (dealer?.role || '').toString().toUpperCase();
    if (role === 'ADMIN' || listing.dealerId === req.user.id) {
      return this.listingService.update(id, dto);
    }

    // Check if user is linked buyer for this listing's dealer
    const isLinked = await this.listingService.isLinkedBuyer(req.user.id, listing.dealerId);
    if (!isLinked) {
      throw new ForbiddenException('You are not allowed to update this listing.');
    }

    return this.listingService.update(id, dto);
  }

  @Patch(':id/archive')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN', 'BUYER')
  async archive(@Param('id') id: string, @Req() req: any) {
    const listing = await this.listingService.findOneById(id);

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    const dealer = await this.dealerService.findById(req.user.id);
    const role = (dealer?.role || '').toString().toUpperCase();
    if (role === 'ADMIN' || listing.dealerId === req.user.id) {
      return this.listingService.archive(id);
    }

    const isLinked = await this.listingService.isLinkedBuyer(req.user.id, listing.dealerId);
    if (!isLinked) {
      throw new ForbiddenException('You are not allowed to archive this listing.');
    }

    return this.listingService.archive(id);
  }

  @Patch(':id/activate')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN', 'BUYER')
  async activate(@Param('id') id: string, @Req() req: any) {
    const listing = await this.listingService.findOneById(id);

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    const dealer = await this.dealerService.findById(req.user.id);
    const role = (dealer?.role || '').toString().toUpperCase();
    if (role === 'ADMIN' || listing.dealerId === req.user.id) {
      return this.listingService.activate(id);
    }

    const isLinked = await this.listingService.isLinkedBuyer(req.user.id, listing.dealerId);
    if (!isLinked) {
      throw new ForbiddenException('You are not allowed to activate this listing.');
    }

    return this.listingService.activate(id);
  }

  @Patch(':id/sold')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN', 'BUYER')
  async markAsSold(@Param('id') id: string, @Req() req: any) {
    const listing = await this.listingService.findOneById(id);

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    const dealer = await this.dealerService.findById(req.user.id);
    const role = (dealer?.role || '').toString().toUpperCase();
    if (role === 'ADMIN' || listing.dealerId === req.user.id) {
      return this.listingService.markAsSold(id);
    }

    const isLinked = await this.listingService.isLinkedBuyer(req.user.id, listing.dealerId);
    if (!isLinked) {
      throw new ForbiddenException('You are not allowed to mark this listing as sold.');
    }

    return this.listingService.markAsSold(id);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN', 'BUYER')
  async delete(@Param('id') id: string, @Req() req: any) {
    const listing = await this.listingService.findOne(id);

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    const dealer = await this.dealerService.findById(req.user.id);
    const role = (dealer?.role || '').toString().toUpperCase();
    if (role === 'ADMIN' || listing.dealerId === req.user.id) {
      return this.listingService.delete(id);
    }

    const isLinked = await this.listingService.isLinkedBuyer(req.user.id, listing.dealerId);
    if (!isLinked) {
      throw new ForbiddenException('You are not allowed to delete this listing.');
    }

    return this.listingService.delete(id);
  }
}
