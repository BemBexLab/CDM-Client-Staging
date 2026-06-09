import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { CreateLeaseLeadDto } from './dto/create-lease-lead.dto';

@Injectable()
export class LeadsService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

  // Create a new lead with basic validation
  async createLead(createLeadDto: CreateLeadDto) {
    const { listingId, dealerId, email } = createLeadDto;

    if (!listingId) throw new BadRequestException('listingId is required');
    if (!dealerId) throw new BadRequestException('dealerId is required');
    if (!email) throw new BadRequestException('email is required');

    try {
      // Ensure listing exists
      const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
      if (!listing) throw new BadRequestException('Listing not found');

      // Ensure dealer exists
      const dealer = await this.prisma.dealer.findUnique({ where: { id: dealerId } });
      if (!dealer) throw new BadRequestException('Dealer not found');

      const lead = await this.prisma.lead.create({
        data: {
          email: createLeadDto.email,
          phone: createLeadDto.phone || null,
          name: createLeadDto.name || null,
          postCode: (createLeadDto as any).postCode || null,
          message: (createLeadDto as any).message || null,
          listingId: createLeadDto.listingId,
          dealerId: createLeadDto.dealerId,
        },
      });

      // Notify the seller (dealer) about the new lead
      try {
        const listing = await this.prisma.listing.findUnique({ where: { id: createLeadDto.listingId } });
        const dealer = await this.prisma.dealer.findUnique({ where: { id: createLeadDto.dealerId } });
        await this.notifications.createNotification({
          recipientId: createLeadDto.dealerId,
          type: 'lead.create',
          message: `New lead for your listing ${listing?.make} ${listing?.model} (${listing?.year})`,
          data: { leadId: lead.id, listingId: listing?.id },
          actorId: lead.id,
        });

        // Also notify admin
        await this.notifications.createNotification({
          recipientRole: 'ADMIN',
          type: 'lead.create',
          message: `New lead for listing ${listing?.id} by ${dealer?.name || dealer?.email}`,
          data: { leadId: lead.id, listingId: listing?.id, dealerId: dealer?.id },
          actorId: lead.id,
        });
      } catch (e) {
        console.warn('Failed to create lead notifications', e);
      }

      return lead;
    } catch (error: any) {
      console.error('Failed to create lead:', error?.message ?? error);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Unable to create lead');
    }
  }

  // Create a lease-specific lead (for lease listings)
  async createLeaseLead(createLeaseLeadDto: CreateLeaseLeadDto) {
    const { listingId, dealerId, email } = createLeaseLeadDto;

    if (!listingId) throw new BadRequestException('listingId is required');
    if (!email) throw new BadRequestException('email is required');

    try {
      // Ensure lease listing exists
      const leaseListing = await this.prisma.leaseListing.findUnique({ where: { id: listingId } });
      if (!leaseListing) throw new BadRequestException('Lease listing not found');

      const dealerToUse = leaseListing.dealerId || createLeaseLeadDto.dealerId || null;
      const brokerToUse = leaseListing.brokerId || null;

      const lead = await this.prisma.leaseLead.create({
        data: {
          leaseListingId: listingId,
          dealerId: dealerToUse,
          brokerId: brokerToUse,
          email: createLeaseLeadDto.email,
          phone: createLeaseLeadDto.phone || null,
          name: createLeaseLeadDto.name || null,
          address: createLeaseLeadDto.address || null,
          message: createLeaseLeadDto.message || null,
        },
      });

      // Notify dealer/broker and admin
      try {
        if (dealerToUse) {
          await this.notifications.createNotification({
            recipientId: dealerToUse,
            type: 'lease.lead.create',
            message: `New lead for your lease listing: ${leaseListing.make} ${leaseListing.model}`,
            data: { leadId: lead.id, leaseListingId: leaseListing.id },
            actorId: lead.id,
          });
        } else if (brokerToUse) {
          // Brokers live in a separate table; use recipientRole = SELLER and include brokerId in data
          await this.notifications.createNotification({
            recipientRole: 'SELLER',
            type: 'lease.lead.create',
            message: `New lead for your lease listing: ${leaseListing.make} ${leaseListing.model}`,
            data: { leadId: lead.id, leaseListingId: leaseListing.id, brokerId: brokerToUse },
            actorId: lead.id,
          });
        }

        await this.notifications.createNotification({
          recipientRole: 'ADMIN',
          type: 'lease.lead.create',
          message: `New lease lead for listing ${leaseListing.id}`,
          data: { leadId: lead.id, leaseListingId: leaseListing.id, dealerId: dealerToUse, brokerId: brokerToUse },
          actorId: lead.id,
        });
      } catch (e) {
        console.warn('Failed to create lease lead notifications', e);
      }

      return lead;
    } catch (error: any) {
      console.error('Failed to create lease lead:', error?.message ?? error);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Unable to create lease lead');
    }
  }

  // Get all lease leads (admin)
  async getAllLeaseLeads() {
    try {
      return await this.prisma.leaseLead.findMany({
        include: {
          dealer: { select: { id: true, name: true, email: true, leadEmail: true, profilePicture: true } },
          broker: { select: { id: true, name: true, email: true, leadEmail: true } },
          leaseListing: { select: { id: true, make: true, model: true, year: true, monthlyPayment: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      console.error('Failed to retrieve lease leads:', error);
      throw new InternalServerErrorException('Unable to retrieve lease leads');
    }
  }

  // Get lease leads for a dealer or broker (only those that are pushed)
  async getLeaseLeadsForDealer(ownerId: string, role?: string) {
    try {
      const where: any = { isPushed: true };
      
      // If role is explicitly BROKER, filter by brokerId
      // Otherwise default to dealerId (covers SELLER/DEALER/ADMIN etc)
      if (role === 'BROKER') {
        where.brokerId = ownerId;
      } else {
        where.dealerId = ownerId;
      }

      return await this.prisma.leaseLead.findMany({
        where,
        include: {
          leaseListing: { select: { id: true, make: true, model: true, year: true, monthlyPayment: true } },
          dealer: { select: { id: true, name: true } },
          broker: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      console.error('Failed to retrieve lease leads for dealer:', error);
      throw new InternalServerErrorException('Unable to retrieve lease leads for dealer');
    }
  }

  // Mark a lease lead as pushed (admin only)
  async pushLeaseLead(leadId: string) {
    try {
      return await this.prisma.leaseLead.update({
        where: { id: leadId },
        data: { isPushed: true },
      });
    } catch (error) {
      console.error('Failed to push lease lead:', error);
      throw new InternalServerErrorException('Unable to push lease lead');
    }
  }

  // Delete a lease lead by id. Allowed for ADMIN or the dealer who owns the lead.
  async deleteLeaseLead(leadId: string, requesterId: string) {
    try {
      const lead = await this.prisma.leaseLead.findUnique({ where: { id: leadId } });
      if (!lead) throw new NotFoundException('Lease lead not found');

      const requester = await this.prisma.dealer.findUnique({ where: { id: requesterId } });
      const isAdmin = requester?.role === 'ADMIN';

      if (!isAdmin && lead.dealerId !== requesterId) {
        throw new ForbiddenException('Not authorized to delete this lease lead');
      }

      await this.prisma.leaseLead.delete({ where: { id: leadId } });
      return { ok: true };
    } catch (error: any) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) throw error;
      console.error('Failed to delete lease lead:', error?.message ?? error);
      throw new InternalServerErrorException('Unable to delete lease lead');
    }
  }

  // Update lease lead (general purpose)
  async updateLeaseLead(leadId: string, data: any) {
    try {
      const { id, createdAt, dealer, broker, leaseListing, ...updatableData } = data;
      return await this.prisma.leaseLead.update({
        where: { id: leadId },
        data: updatableData,
      });
    } catch (error) {
      console.error('Failed to update lease lead:', error);
      throw new InternalServerErrorException('Unable to update lease lead');
    }
  }

  // Update lease lead status
  async updateLeaseLeadStatus(leadId: string, status: string) {
    const allowed = ['New', 'Contacted', 'Paid', 'Open', 'Closed'];
    if (!allowed.includes(status)) throw new BadRequestException('Invalid status');
    try {
      // Load existing lead to check current status and leaseListingId
      const existingLead = await this.prisma.leaseLead.findUnique({ where: { id: leadId } });
      if (!existingLead) throw new NotFoundException('Lease lead not found');

      // If transitioning to Closed from a non-Closed state, decrement dealsAvailable on the lease listing
      if (status === 'Closed' && existingLead.status !== 'Closed') {
        const leaseListingId = existingLead.leaseListingId;
        if (leaseListingId) {
          const leaseListing = await this.prisma.leaseListing.findUnique({ where: { id: leaseListingId } });
          if (leaseListing) {
            // Parse current dealsAvailable (stored as string in schema) to int
            let current = 0;
            if (typeof (leaseListing as any).dealsAvailable === 'string' && (leaseListing as any).dealsAvailable !== '') {
              current = parseInt((leaseListing as any).dealsAvailable, 10);
              if (isNaN(current)) current = 0;
            }
            const newVal = Math.max(0, current - 1);

            // Update both lead status and listing availability in a transaction
            const [updatedLead] = await this.prisma.$transaction([
              this.prisma.leaseLead.update({ where: { id: leadId }, data: { status } as any }),
              this.prisma.leaseListing.update({ where: { id: leaseListingId }, data: { dealsAvailable: String(newVal) } as any }),
            ]);
            return updatedLead;
          }
        }
      }

      // Fallback: just update the lead status
      const updated = await this.prisma.leaseLead.update({ where: { id: leadId }, data: { status } as any });
      return updated;
    } catch (error) {
      console.error('Failed to update lease lead status:', error);
      throw new InternalServerErrorException('Unable to update lease lead status');
    }
  }

  // Delete a lead by id. Allowed for ADMIN or the dealer who owns the lead.
  async deleteLead(leadId: string, requesterId: string) {
    try {
      const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
      if (!lead) throw new NotFoundException('Lead not found');

      // Load requester dealer record to check role
      const requester = await this.prisma.dealer.findUnique({ where: { id: requesterId } });
      const isAdmin = requester?.role === 'ADMIN';

      if (!isAdmin && lead.dealerId !== requesterId) {
        throw new ForbiddenException('Not authorized to delete this lead');
      }

      await this.prisma.lead.delete({ where: { id: leadId } });
      return { ok: true };
    } catch (error: any) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) throw error;
      console.error('Failed to delete lead:', error?.message ?? error);
      throw new InternalServerErrorException('Unable to delete lead');
    }
  }

  // Get all leads for a specific dealer
  async getLeadsForDealer(dealerId: string) {
    try {
      // Get leads for the current dealer
      return await this.prisma.lead.findMany({
        where: { dealerId }, // Filter by dealerId
      });
    } catch (error) {
      console.error('Failed to retrieve leads for dealer:', error);
      throw new InternalServerErrorException('Unable to retrieve leads for the dealer');
    }
  }

  // Get all leads across dealers (admin use). Include dealer and listing relations.
  async getAllLeads() {
    try {
      return await this.prisma.lead.findMany({
        include: {
          dealer: {
            select: { id: true, name: true, email: true, profilePicture: true },
          },
          listing: {
            select: { id: true, make: true, model: true, year: true, type: true, price: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      console.error('Failed to retrieve all leads:', error);
      throw new InternalServerErrorException('Unable to retrieve leads');
    }
  }
}
