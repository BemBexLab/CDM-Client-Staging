import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateLeadDto } from './dto/create-lead.dto';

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
