import { Controller, Get, Param, UseGuards, Delete, HttpCode, Patch, Body, BadRequestException, NotFoundException } from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { DealerService } from '../dealer/dealer.service';
import { UsersService } from '../users/users.service';
import { ListingService } from '../listing/listing.service';
import { LeadsService } from '../leads/leads.service';

@Controller('admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly dealerService: DealerService,
    private readonly listingService: ListingService,
    private readonly leadsService: LeadsService,
    private readonly usersService: UsersService,
  ) { }

  // GET /admin/users -> list all dealers (optionally filter by role via query in future)
  @Get('users')
  async getUsers() {
    const dealers = await this.dealerService.findAll();
    const users = await this.usersService.findAll();

    const mappedDealers = dealers.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? null,
      fakePhone: (u as any).fakePhone ?? null,
      role: u.role,
      createdAt: u.createdAt,
    }));

    const mappedUsers = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? null,
      role: u.role,
      createdAt: u.createdAt,
    }));

    // Combine both lists — dealers (sellers) first, then other users
    return [...mappedDealers, ...mappedUsers];
  }

  // GET /admin/users/count -> return count per role (e.g., sellers)
  @Get('users/count')
  async getUsersCount() {
    const dealersSellers = await this.dealerService.countByRole('SELLER');
    const dealersBuyers = await this.dealerService.countByRole('BUYER');
    const dealersAdmins = await this.dealerService.countByRole('ADMIN');

    const usersSellers = await this.usersService.countByRole('SELLER');
    const usersBuyers = await this.usersService.countByRole('BUYER');
    const usersAdmins = await this.usersService.countByRole('ADMIN');

    const sellers = dealersSellers + usersSellers;
    const buyers = dealersBuyers + usersBuyers;
    const admins = dealersAdmins + usersAdmins;

    return { sellers, buyers, admins };
  }

  // GET /admin/listings -> list all listings with dealer info
  @Get('listings')
  async getListings() {
    const listings = await this.listingService.findAllAdmin();
    return listings;
  }

  // GET /admin/listings/:id -> listing detail (includes dealer relation)
  @Get('listings/:id')
  async getListing(@Param('id') id: string) {
    const listing = await this.listingService.findOneById(id);
    return listing;
  }

  // GET /admin/leads -> return all leads with dealer info (admin-only)
  @Get('leads')
  async getLeads() {
    const leads = await this.leadsService.getAllLeads();
    return leads.map((l: any) => ({
      id: l.id,
      name: l.name,
      email: l.email,
      phone: l.phone,
      listingId: l.listingId,
      dealerId: l.dealerId,
      createdAt: l.createdAt,
      dealer: l.dealer,
      listing: l.listing,
    }));
  }

  // DELETE /admin/users/:id -> delete a dealer/user
  @Delete('users/:id')
  @HttpCode(200)
  async deleteUser(@Param('id') id: string) {
    // Try deleting from dealers first; if not found, delete from users
    try {
      await this.dealerService.deleteDealer(id);
      return { ok: true };
    } catch (e) {
      // If dealer delete failed because not found, try users table
      try {
        await this.usersService.deleteUser(id);
        return { ok: true };
      } catch (err) {
        // Re-throw original error for clarity
        throw e;
      }
    }
  }

  // PATCH /admin/users/:id/role -> change role and migrate record between tables as needed
  @Patch('users/:id/role')
  @HttpCode(200)
  async changeUserRole(@Param('id') id: string, @Body() body: { role: string }) {
    const role = String(body?.role || '').toUpperCase();
    // allow SELLER, BUYER and ADMIN role transitions via admin API
    if (!['SELLER', 'BUYER', 'ADMIN'].includes(role)) throw new BadRequestException('Invalid role');

    // Try to find record in both tables
    let dealer: any = null;
    let user: any = null;
    try { dealer = await this.dealerService.findById(id); } catch (e) { dealer = null; }
    try { user = await this.usersService.findById(id); } catch (e) { user = null; }

    if (role === 'SELLER') {
      if (dealer) {
        // already a dealer, just update role flag if necessary
        await this.dealerService.updateRole(id, role);
        return { ok: true };
      }
      if (user) {
        await this.usersService.promoteToDealer(id);
        return { ok: true };
      }
      throw new NotFoundException('User not found');
    }

    if (role === 'BUYER') {
      if (user) {
        await this.usersService.updateRole(id, role);
        return { ok: true };
      }
      if (dealer) {
        await this.dealerService.demoteToUser(id);
        return { ok: true };
      }
      throw new NotFoundException('User not found');
    }

    // Support promoting/demoting to ADMIN: update role on existing record (dealer or user)
    if (role === 'ADMIN') {
      if (dealer) {
        await this.dealerService.updateRole(id, role);
        return { ok: true };
      }
      if (user) {
        await this.usersService.updateRole(id, role);
        return { ok: true };
      }
      throw new NotFoundException('User not found');
    }
  }

  // PATCH /admin/users/:id -> update dealer fields (fakePhone/phone) (admin-only)
  @Patch('users/:id')
  @HttpCode(200)
  async updateUser(@Param('id') id: string, @Body() body: any) {
    // Try updating dealer profile fields if dealer exists
    let dealer: any = null;
    try { dealer = await this.dealerService.findById(id); } catch (e) { dealer = null; }
    if (dealer) {
      const updateData: any = {};
      if (body.fakePhone !== undefined) updateData.fakePhone = body.fakePhone;
      if (body.phone !== undefined) updateData.phone = body.phone;
      await this.dealerService.updateProfile(id, updateData);
      return { ok: true };
    }
    throw new NotFoundException('User not found');
  }
}
