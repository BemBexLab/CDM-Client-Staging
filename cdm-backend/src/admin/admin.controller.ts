import { Controller, Get, Param, UseGuards, Delete, HttpCode, Patch, Body, BadRequestException, NotFoundException, Req, Query } from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { DealerService } from '../dealer/dealer.service';
import { BrokerService } from '../broker/broker.service';
import { UsersService } from '../users/users.service';
import { ListingService } from '../listing/listing.service';
import { LeaseListingService } from '../lease-listing/lease-listing.service';
import { LeadsService } from '../leads/leads.service';
import { GlobalLeaseConfigService } from './global-lease-config.service';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly dealerService: DealerService,
    private readonly brokerService: BrokerService,
    private readonly listingService: ListingService,
    private readonly leaseListingService: LeaseListingService,
    private readonly leadsService: LeadsService,
    private readonly usersService: UsersService,
    private readonly globalLeaseConfigService: GlobalLeaseConfigService,
    private readonly prisma: PrismaService,
  ) { }

  private async getRoleRecords(id: string) {
    const [dealer, user, broker] = await Promise.all([
      this.dealerService.findById(id).catch(() => null),
      this.usersService.findById(id).catch(() => null),
      this.brokerService.findById(id).catch(() => null),
    ]);

    return { dealer, user, broker };
  }

  private async cleanupDuplicateRoleRows(id: string, keep: 'DEALER' | 'BROKER' | 'USER') {
    const deletes: Promise<any>[] = [];

    if (keep !== 'USER') deletes.push(this.prisma.user.deleteMany({ where: { id } }));
    if (keep !== 'DEALER') deletes.push(this.prisma.dealer.deleteMany({ where: { id } }));
    if (keep !== 'BROKER') deletes.push(this.prisma.broker.deleteMany({ where: { id } }));

    await Promise.all(deletes);
  }

  // GET /admin/lease-config -> global lease settings shared by all lease listings
  @Get('lease-config')
  async getLeaseConfig() {
    return this.globalLeaseConfigService.getConfig();
  }

  // GET /admin/lease-deal-reservations -> list all lease deal reservations (admin-only)
  @Get('lease-deal-reservations')
  async getLeaseDealReservations() {
    return this.prisma.leaseDealReservation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        leaseListing: { select: { year: true, make: true, model: true, trim: true } },
        dealer: { select: { id: true, name: true, email: true, phone: true } },
        broker: { select: { id: true, name: true, email: true, phone: true } },
      },
    });
  }

  // DELETE /admin/lease-deal-reservations/:id -> delete a single reservation (admin-only)
  @Delete('lease-deal-reservations/:id')
  @HttpCode(200)
  async deleteLeaseDealReservation(@Param('id') id: string) {
    const existing = await this.prisma.leaseDealReservation.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Reservation not found');
    await this.prisma.leaseDealReservation.delete({ where: { id } });
    return { ok: true };
  }

  // PATCH /admin/lease-deal-reservations/:id -> update editable reservation fields
  @Patch('lease-deal-reservations/:id')
  async updateLeaseDealReservation(
    @Param('id') id: string,
    @Body() body: { contactStatus?: string; notes?: string },
  ) {
    const contactStatus = String(body?.contactStatus || '').trim();
    const notes = String(body?.notes || 'none').trim() || 'none';
    const allowedStatuses = ['Contacted', 'Not contacted'];

    if (!allowedStatuses.includes(contactStatus)) {
      throw new BadRequestException('Invalid contact status');
    }

    const existing = await this.prisma.leaseDealReservation.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Reservation not found');

    return this.prisma.leaseDealReservation.update({
      where: { id },
      data: { contactStatus, notes },
    });
  }

  // PATCH /admin/lease-config -> update global lease settings
  @Patch('lease-config')
  async updateLeaseConfig(
    @Body() body: { contactNumber?: string | number; reservePrice?: string | number; disclaimer?: string },
    @Req() req: any,
  ) {
    const contactNumberRaw = body?.contactNumber ?? '';
    const reservePriceRaw = body?.reservePrice ?? 0;
    const disclaimerRaw = body?.disclaimer ?? '';

    const contactNumber = String(contactNumberRaw).replace(/\D/g, '');
    const reservePrice = Number(reservePriceRaw);
    const disclaimer = String(disclaimerRaw).trim();

    if (!Number.isFinite(reservePrice) || reservePrice < 0) {
      throw new BadRequestException('Invalid reservePrice');
    }

    return this.globalLeaseConfigService.updateConfig({
      contactNumber,
      reservePrice,
      disclaimer,
      updatedBy: req?.user?.id || null,
    });
  }

  // GET /admin/users -> list all dealers (optionally filter by role via query in future)
  @Get('users')
  async getUsers() {
    const dealers = await this.dealerService.findAll();
    const users = await this.usersService.findAll();
    const brokers = await this.brokerService.findAll();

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

    const mappedBrokers = brokers.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? null,
      fakePhone: (u as any).fakePhone ?? null,
      brokerListingLimit: (u as any).brokerListingLimit ?? (u as any).broker_listing_limit ?? 5,
      role: 'BROKER',
      createdAt: u.createdAt,
    }));

    // Combine all lists — dealers first, then brokers, then other users
    return [...mappedDealers, ...mappedBrokers, ...mappedUsers];
  }

  // GET /admin/users/count -> return count per role (e.g., sellers)
  @Get('users/count')
  async getUsersCount() {
    const dealersSellers = await this.dealerService.countByRole('SELLER');
    const dealersBuyers = await this.dealerService.countByRole('BUYER');
    const dealersAdmins = await this.dealerService.countByRole('ADMIN');

    const brokersSellers = await this.brokerService.countByRole('SELLER');
    const brokersBrokers = await this.brokerService.countByRole('BROKER');

    const usersSellers = await this.usersService.countByRole('SELLER');
    const usersBuyers = await this.usersService.countByRole('BUYER');
    const usersAdmins = await this.usersService.countByRole('ADMIN');

    const sellers = dealersSellers + brokersSellers + brokersBrokers + usersSellers;
    const buyers = dealersBuyers + usersBuyers;
    const admins = dealersAdmins + usersAdmins;

    return { sellers, buyers, admins };
  }

  // GET /admin/dashboard-data -> compact data for dashboard cards/charts
  @Get('dashboard-data')
  async getDashboardData() {
    const [dealers, brokers, users, leads, listings] = await Promise.all([
      this.prisma.dealer.findMany({ select: { id: true, role: true, createdAt: true } }),
      this.prisma.broker.findMany({ select: { id: true, createdAt: true } }),
      this.prisma.user.findMany({ select: { id: true, role: true, createdAt: true } }),
      this.prisma.lead.findMany({ select: { id: true, createdAt: true } }),
      this.prisma.listing.findMany({ select: { id: true, createdAt: true } }),
    ]);

    return {
      users: [
        ...dealers.map((u) => ({ id: u.id, role: u.role, createdAt: u.createdAt })),
        ...brokers.map((u) => ({ id: u.id, role: 'BROKER', createdAt: u.createdAt })),
        ...users.map((u) => ({ id: u.id, role: u.role, createdAt: u.createdAt })),
      ],
      leads,
      listings,
    };
  }

  // GET /admin/listings -> list all listings with dealer info
  @Get('listings')
  async getListings(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
  ) {
    const pageNum = page ? Math.max(1, parseInt(page, 10) || 1) : undefined;
    const limitNum = limit ? Math.max(1, Math.min(100, parseInt(limit, 10) || 12)) : undefined;
    const sortOrder = sort === 'old' ? 'old' : 'new';

    const listings = await this.listingService.findAllAdmin(pageNum, limitNum, {
      search,
      sort: sortOrder,
    });
    return listings;
  }

  // GET /admin/lease-listings -> admin view of all lease listings
  @Get('lease-listings')
  async getLeaseListings() {
    const res = await this.leaseListingService.findAll(1, 10000);
    return res;
  }

  // PATCH /admin/lease-listings/:id/status -> update lease listing status (e.g., approve)
  @Patch('lease-listings/:id/status')
  async updateLeaseListingStatus(@Param('id') id: string, @Body() body: { status: string }) {
    const allowed = ['Pending', 'Active', 'Archived', 'Sold'];
    if (!body || !body.status || !allowed.includes(body.status)) throw new BadRequestException('Invalid status');
    const updated = await this.leaseListingService.update(id, { status: body.status } as any);
    return updated;
  }

  // DELETE /admin/lease-listings/:id -> delete any lease listing as admin
  @Delete('lease-listings/:id')
  @HttpCode(200)
  async deleteLeaseListing(@Param('id') id: string) {
    const existing = await this.leaseListingService.findOne(id);
    if (!existing) throw new NotFoundException('Lease listing not found');
    await this.leaseListingService.delete(id);
    return { ok: true };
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

  // GET /admin/lease-leads -> return all lease leads with dealer and leaseListing info (admin-only)
  @Get('lease-leads')
  async getLeaseLeads() {
    const leads = await this.leadsService.getAllLeaseLeads();
    return leads.map((l: any) => ({
      id: l.id,
      name: l.name,
      email: l.email,
      phone: l.phone,
      leaseListingId: l.leaseListingId,
      dealerId: l.dealerId,
      brokerId: l.brokerId,
      address: l.address,
      message: l.message,
      status: l.status,
      createdAt: l.createdAt,
      dealer: l.dealer,
      broker: l.broker,
      leaseListing: l.leaseListing,
    }));
  }

  // PATCH /admin/lease-leads/:id/status -> update lease lead status
  @Patch('lease-leads/:id/status')
  async updateLeaseLeadStatus(@Param('id') id: string, @Body() body: { status: string }) {
    const allowed = ['Unpaid', 'Paid'];
    if (!body || !body.status || !allowed.includes(body.status)) throw new BadRequestException('Invalid status');
    const updated = await this.leadsService.updateLeaseLeadStatus(id, body.status);
    return updated;
  }

  // PATCH /admin/lease-leads/:id -> update lease lead
  @Patch('lease-leads/:id')
  async updateLeaseLead(@Param('id') id: string, @Body() body: any) {
    return await this.leadsService.updateLeaseLead(id, body);
  }

  // PATCH /admin/lease-leads/:id/push -> mark lease lead as pushed
  @Patch('lease-leads/:id/push')
  async pushLeaseLead(@Param('id') id: string) {
    return await this.leadsService.pushLeaseLead(id);
  }

  // PATCH /admin/users/:id/role -> change role and migrate record between tables as needed
  @Patch('users/:id/role')
  @HttpCode(200)
  async changeUserRole(@Param('id') id: string, @Body() body: { role: string; leadEmail?: string; lead_email?: string }) {
    const role = String(body?.role || '').toUpperCase();
    // allow SELLER, BUYER, BROKER and ADMIN role transitions via admin API
    if (!['SELLER', 'BUYER', 'BROKER', 'ADMIN'].includes(role)) throw new BadRequestException('Invalid role');

    const { dealer, user, broker } = await this.getRoleRecords(id);

    if (role === 'SELLER') {
      if (user) {
        await this.usersService.promoteToDealer(id);
      } else if (dealer) {
        await this.dealerService.updateRole(id, role);
      } else if (broker) {
        await this.brokerService.demoteToUser(id);
        await this.usersService.promoteToDealer(id);
      } else {
        throw new NotFoundException('User not found');
      }

      await this.cleanupDuplicateRoleRows(id, 'DEALER');
      return { ok: true };
    }

    if (role === 'BROKER') {
      if (user) {
        await this.brokerService.promoteToBroker(id, body?.leadEmail || body?.lead_email || null);
      } else if (broker) {
        await this.brokerService.updateRole(id, role);
        if (body?.leadEmail || body?.lead_email) {
          await this.brokerService.updateProfile(id, { leadEmail: body?.leadEmail || body?.lead_email });
        }
      } else if (dealer) {
        await this.dealerService.demoteToUser(id);
        await this.brokerService.promoteToBroker(id, body?.leadEmail || body?.lead_email || null);
      } else {
        throw new NotFoundException('User not found');
      }

      await this.cleanupDuplicateRoleRows(id, 'BROKER');
      return { ok: true };
    }

    if (role === 'BUYER') {
      if (dealer) {
        await this.dealerService.demoteToUser(id);
      } else if (user) {
        await this.usersService.updateRole(id, role);
      } else if (broker) {
        await this.brokerService.demoteToUser(id);
      } else {
        throw new NotFoundException('User not found');
      }

      await this.cleanupDuplicateRoleRows(id, 'USER');
      return { ok: true };
    }

    // Support promoting/demoting to ADMIN: update role on existing record (dealer or user)
    if (role === 'ADMIN') {
      if (broker) {
        await this.brokerService.updateRole(id, role);
        await this.cleanupDuplicateRoleRows(id, 'BROKER');
        return { ok: true };
      }
      if (dealer) {
        await this.dealerService.updateRole(id, role);
        await this.cleanupDuplicateRoleRows(id, 'DEALER');
        return { ok: true };
      }
      if (user) {
        await this.usersService.updateRole(id, role);
        await this.cleanupDuplicateRoleRows(id, 'USER');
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

    let broker: any = null;
    try { broker = await this.brokerService.findById(id); } catch (e) { broker = null; }
    if (broker) {
      const updateData: any = {};
      if (body.fakePhone !== undefined) updateData.fakePhone = body.fakePhone;
      if (body.phone !== undefined) updateData.phone = body.phone;
      if (body.brokerListingLimit !== undefined) {
        const parsed = parseInt(String(body.brokerListingLimit), 10);
        if (!Number.isFinite(parsed) || parsed < 0) {
          throw new BadRequestException('Invalid brokerListingLimit');
        }
        updateData.brokerListingLimit = parsed;
      }
      await this.brokerService.updateProfile(id, updateData);
      return { ok: true };
    }
    throw new NotFoundException('User not found');
  }

  @Delete('users/:id')
  @HttpCode(200)
  async deleteUser(@Param('id') id: string) {
    // Try deleting from dealers first; then brokers; then users
    try {
      await this.dealerService.deleteDealer(id);
      return { ok: true };
    } catch (e) {
      try {
        await this.brokerService.deleteBroker(id);
        return { ok: true };
      } catch (brokerErr) {
        try {
          await this.usersService.deleteUser(id);
          return { ok: true };
        } catch (userErr) {
          throw e;
        }
      }
    }
  }
}
