import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
  NotFoundException,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { DealerService } from './dealer.service';
import { UsersService } from '../users/users.service';
import { UpdateDealerDto } from './dto/update-dealer.dto';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('dealer')
export class DealerController {
  constructor(
    private dealerService: DealerService,
    private usersService: UsersService,
    private prisma: PrismaService,
  ) { }

  private async resolveDealerId(userId: string) {
    const dealer = await this.dealerService.findById(userId);
    if (dealer) return dealer.id;

    const user = await this.usersService.findById(userId);
    return user?.dealer_id ?? null;
  }

  // ----------------------------
  // PROTECTED: Fetch own profile
  // ----------------------------
  @UseGuards(SupabaseAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    const dealerId = req.user.id;
    if (!dealerId) throw new NotFoundException('Dealer ID is missing from token.');

    // Try dealers table first
    const dealer = await this.dealerService.findById(dealerId);
    if (dealer) {
      return {
        id: dealer.id,
        name: dealer.name,
        email: dealer.email,
        phone: dealer.phone ?? null,
        description: (dealer as any).description ?? null,
        fakePhone: (dealer as any).fakePhone ?? null,
        address: (dealer as any).adress ?? null,
        zip: (dealer as any).zip ?? null,
        leadEmail: (dealer as any).leadEmail ?? (dealer as any).lead_email ?? null,
        profileImage: dealer.profilePicture ?? null,
        sftpUsername: dealer.sftpUsername ?? null,
        sftpPassword: dealer.sftpPassword ?? null,
        role: dealer.role ?? null,
      };
    }

    // Fallback: check users table (admins/buyers stored in `users`)
    const user = await this.usersService.findById(dealerId);
    if (!user) throw new NotFoundException('User not found');

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      profileImage: user.profilePicture ?? null,
      sftpUsername: null,
      role: user.role ?? null,
    };
  }

  // ----------------------------
  // PROTECTED: Compact dashboard data
  // ----------------------------
  @UseGuards(SupabaseAuthGuard)
  @Get('dashboard-data')
  async getDashboardData(@Request() req) {
    const dealerId = await this.resolveDealerId(req.user.id);
    if (!dealerId) throw new NotFoundException('Dealer not found');

    const [listings, leads] = await Promise.all([
      this.prisma.listing.findMany({
        where: { dealerId },
        select: { id: true, createdAt: true },
      }),
      this.prisma.lead.findMany({
        where: { dealerId },
        select: { id: true, createdAt: true },
      }),
    ]);

    return { listings, leads };
  }

  // ----------------------------
  // PROTECTED: Update own profile
  // ----------------------------
  @UseGuards(SupabaseAuthGuard)
  @Patch('profile')
  async updateProfile(@Request() req, @Body() dto: UpdateDealerDto) {
    const dealerId = req.user.id;
    if (!dealerId) throw new NotFoundException('Dealer ID is missing from token.');

    const updateData: Partial<UpdateDealerDto> = {};
    ['name', 'phone', 'fakePhone', 'profileImage', 'description', 'address', 'zip', 'leadEmail'].forEach((key) => {
      if (dto[key] !== undefined && dto[key] !== "") {
        updateData[key] = dto[key];
      }
    });

    if (!Object.keys(updateData).length) {
      throw new BadRequestException('No fields to update.');
    }

    const updatedDealer = await this.dealerService.updateProfile(dealerId, updateData);

    return {
      id: updatedDealer.id,
      name: updatedDealer.name,
      email: updatedDealer.email,
      phone: updatedDealer.phone ?? null,
      fakePhone: (updatedDealer as any).fakePhone ?? null,
      description: (updatedDealer as any).description ?? null,
      address: (updatedDealer as any).adress ?? null,
      zip: (updatedDealer as any).zip ?? null,
      leadEmail: (updatedDealer as any).leadEmail ?? (updatedDealer as any).lead_email ?? null,
      profileImage: updatedDealer.profilePicture ?? null,
    };
  }

  // ----------------------------
  // PUBLIC: Fetch dealer by ID with listings
  // ----------------------------
  @Get('public/:id')
  async getPublicProfile(@Param('id') id: string) {
    const dealer = await this.dealerService.findByIdWithListings(id);
    if (!dealer) throw new NotFoundException('Dealer not found');

    return {
      id: dealer.id,
      name: dealer.name,
      email: dealer.email,        // optional, remove if sensitive
      leadEmail: (dealer as any).leadEmail ?? (dealer as any).lead_email ?? null,
      phone: dealer.phone ?? null,
      description: (dealer as any).description ?? null,
      fakePhone: (dealer as any).fakePhone ?? null,
      address: (dealer as any).adress ?? null,
      // expose profile image publicly (both camelCase and snake_case for frontend callers)
      profileImage: dealer.profilePicture ?? null,
      profile_picture: dealer.profilePicture ?? null,
      listings: dealer.listings ?? [],
    };
  }
}
