import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LeaseLeadStatus, ListingStatus } from '@prisma/client';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateLeaseReservationDto } from './dto/create-lease-reservation.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly reservationFeeCents = 20000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly configService: ConfigService,
  ) {}

  async createLeaseReservation(dto: CreateLeaseReservationDto) {
    const listing = await this.prisma.leaseListing.findUnique({
      where: { id: dto.leaseListingId },
      include: {
        dealer: { select: { id: true, name: true } },
        broker: { select: { id: true, name: true } },
      },
    });

    if (!listing) {
      throw new BadRequestException('Lease listing not found');
    }

    if (listing.status !== ListingStatus.Active) {
      throw new BadRequestException('This lease listing is not available for checkout');
    }

    const amount = this.reservationFeeCents;
    const addressParts = [dto.address1, dto.city, dto.state, dto.zip].filter(Boolean);
    const vehicleTitle = `${listing.year ? `${listing.year} ` : ""}${listing.make || ""} ${listing.model || ""}`.trim();
    const buyerEmail = dto.email.trim();

    const leaseLead = await this.prisma.leaseLead.create({
      data: {
        leaseListingId: listing.id,
        dealerId: listing.dealerId ?? null,
        brokerId: listing.brokerId ?? null,
        email: dto.email.trim(),
        phone: dto.phone?.trim() || null,
        name: dto.fullName.trim(),
        address: addressParts.length ? addressParts.join(', ') : null,
        message: 'Lease reservation checkout initiated',
        status: LeaseLeadStatus.Unpaid,
      },
    });

    if (dto.useDemoPayment) {
      const demoPaymentIntentId = dto.paymentIntentId?.trim() || `demo_payment_intent_${leaseLead.id}`;

      const demoPaymentIntent = {
        id: demoPaymentIntentId,
        amount,
        currency: 'usd',
        metadata: {
          flow: 'lease_reservation',
          leaseLeadId: leaseLead.id,
          leaseListingId: listing.id,
          dealerId: listing.dealerId ?? '',
          brokerId: listing.brokerId ?? '',
          customerEmail: buyerEmail,
          customerAddress1: dto.address1?.trim() ?? '',
          customerCity: dto.city?.trim() ?? '',
          customerState: dto.state?.trim() ?? '',
          customerZip: dto.zip?.trim() ?? '',
          demoPayment: 'true',
        },
      } as unknown as Stripe.PaymentIntent;

      const completedReservation = await this.markReservationPaid(demoPaymentIntent);

      return {
        ok: true,
        demo: true,
        paymentIntentId: demoPaymentIntentId,
        amount,
        currency: 'usd',
        leaseLeadId: leaseLead.id,
        reservationId: completedReservation?.reservationId ?? null,
      };
    }

    try {
      const paymentIntent = await this.getStripeClient().paymentIntents.create({
        amount,
        currency: 'usd',
        receipt_email: dto.email.trim(),
        payment_method_types: ['card'],
        metadata: {
          flow: 'lease_reservation',
          leaseLeadId: leaseLead.id,
          leaseListingId: listing.id,
          dealerId: listing.dealerId ?? '',
          brokerId: listing.brokerId ?? '',
          customerEmail: buyerEmail,
          // Store granular address fields so confirmation doesn't need to split the joined string
          customerAddress1: dto.address1?.trim() ?? '',
          customerCity: dto.city?.trim() ?? '',
          customerState: dto.state?.trim() ?? '',
          customerZip: dto.zip?.trim() ?? '',
        },
        description: `Lease reservation for ${vehicleTitle} from ${buyerEmail}`,
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount,
        currency: paymentIntent.currency,
        leaseLeadId: leaseLead.id,
      };
    } catch (error) {
      this.logger.error('Failed to create Stripe payment intent', error as any);
      await this.prisma.leaseLead.delete({ where: { id: leaseLead.id } }).catch(() => undefined);
      throw new ServiceUnavailableException('Unable to start secure checkout right now');
    }
  }

  async confirmLeaseReservation(paymentIntentId: string) {
    const paymentIntent = await this.getStripeClient().paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.metadata?.flow !== 'lease_reservation') {
      throw new BadRequestException('Unsupported payment intent');
    }

    if (paymentIntent.status !== 'succeeded') {
      throw new BadRequestException(`Payment not completed yet. Current status: ${paymentIntent.status}`);
    }

    const completedReservation = await this.markReservationPaid(paymentIntent);

    return {
      ok: true,
      paymentIntentId: paymentIntent.id,
      leaseLeadId: completedReservation?.leaseLead.id ?? null,
      reservationId: completedReservation?.reservationId ?? null,
      status: paymentIntent.status,
    };
  }

  async handleWebhook(rawBody: Buffer | undefined, signature: string) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new ServiceUnavailableException('Stripe webhook secret is not configured');
    }

    if (!rawBody) {
      throw new BadRequestException('Missing webhook body');
    }

    let event: Stripe.Event;
    try {
      event = this.getStripeClient().webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (error: any) {
      this.logger.warn(`Invalid Stripe webhook signature: ${error?.message || error}`);
      throw new BadRequestException('Invalid Stripe webhook signature');
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await this.markReservationPaid(paymentIntent);
    }

    return { received: true };
  }

  private getStripeClient() {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) {
      throw new ServiceUnavailableException('Stripe secret key is not configured');
    }

    return new Stripe(secretKey, {
      apiVersion: '2025-08-27.basil',
    });
  }

  private async markReservationPaid(paymentIntent: Stripe.PaymentIntent) {
    const leaseLeadId = paymentIntent.metadata?.leaseLeadId;
    if (!leaseLeadId) {
      this.logger.warn(`PaymentIntent ${paymentIntent.id} is missing leaseLeadId metadata`);
      return null;
    }

    const existingLead = await this.prisma.leaseLead.findUnique({
      where: { id: leaseLeadId },
      include: { leaseListing: true },
    });

    if (!existingLead) {
      this.logger.warn(`Lease lead ${leaseLeadId} not found for PaymentIntent ${paymentIntent.id}`);
      return null;
    }

    if (existingLead.status === LeaseLeadStatus.Paid) {
      const existingReservation = await this.prisma.leaseDealReservation.findFirst({
        where: { leaseLeadId },
        orderBy: { createdAt: 'desc' },
        select: { id: true },
      });

      return {
        leaseLead: existingLead,
        reservationId: existingReservation?.id ?? null,
      };
    }

    const updatedLead = await this.prisma.leaseLead.update({
      where: { id: leaseLeadId },
      data: {
        status: LeaseLeadStatus.Paid,
        message: `Lease reservation completed (${paymentIntent.id})`,
      },
      include: { leaseListing: true },
    });

    // Create a LeaseDealReservation record with customer details.
    // Prefer granular fields stored in Stripe metadata; fall back to splitting the joined address string.
    let reservationId: string | null = null;

    try {
      const meta = paymentIntent.metadata ?? {};
      const addressParts = existingLead.address?.split(', ') ?? [];

      const customerAddress = meta.customerAddress1 || addressParts[0] || null;
      const customerCity = meta.customerCity || addressParts[1] || null;
      const customerState = meta.customerState || addressParts[2] || null;
      const customerZip = meta.customerZip || addressParts[3] || null;

      const reservation = await this.prisma.leaseDealReservation.create({
        data: {
          customerName: existingLead.name || '',
          customerEmail: existingLead.email,
          customerPhone: existingLead.phone || null,
          customerAddress,
          customerCity,
          customerState,
          customerZip,
          amountPaid: paymentIntent.amount / 100, // Convert cents to dollars
          currency: paymentIntent.currency,
          stripePaymentId: paymentIntent.id,
          leaseListingId: existingLead.leaseListingId,
          dealerId: existingLead.dealerId || null,
          brokerId: existingLead.brokerId || null,
          leaseLeadId: existingLead.id,
          status: 'Paid',
        },
      });
      reservationId = reservation.id;
      this.logger.log(`LeaseDealReservation created for lead ${existingLead.id}`);
    } catch (reservationError: any) {
      this.logger.error(
        `Failed to create LeaseDealReservation for lead ${existingLead.id}: ${reservationError?.message || reservationError}`,
      );
    }

    // Decrement dealsAvailable on the lease listing (stored as a string number).
    // We guard against null, non-numeric values, and going below 0.
    try {
      const listingForCount = await this.prisma.leaseListing.findUnique({
        where: { id: existingLead.leaseListingId },
        select: { dealsAvailable: true },
      });
      if (listingForCount) {
        const current = parseInt(listingForCount.dealsAvailable ?? '0', 10);
        if (!isNaN(current) && current > 0) {
          await this.prisma.leaseListing.update({
            where: { id: existingLead.leaseListingId },
            data: { dealsAvailable: String(current - 1) },
          });
          this.logger.log(
            `dealsAvailable decremented to ${current - 1} for listing ${existingLead.leaseListingId}`,
          );
        }
      }
    } catch (decrementError: any) {
      this.logger.error(
        `Failed to decrement dealsAvailable for listing ${existingLead.leaseListingId}: ${decrementError?.message || decrementError}`,
      );
    }

    await this.notifyReservationPaid(updatedLead).catch((error) => {
      this.logger.warn(`Failed to create reservation-paid notifications: ${error?.message || error}`);
    });

    return { leaseLead: updatedLead, reservationId };
  }

  private async notifyReservationPaid(leaseLead: {
    id: string;
    dealerId: string | null;
    brokerId: string | null;
    leaseListingId: string;
    leaseListing: { year: number; make: string; model: string };
  }) {
    const title = `${leaseLead.leaseListing.year} ${leaseLead.leaseListing.make} ${leaseLead.leaseListing.model}`.trim();

    if (leaseLead.dealerId) {
      await this.notifications.createNotification({
        recipientId: leaseLead.dealerId,
        type: 'lease.reservation.paid',
        message: `Reservation payment received for ${title}`,
        data: { leadId: leaseLead.id, leaseListingId: leaseLead.leaseListingId },
        actorId: leaseLead.id,
      });
    } else if (leaseLead.brokerId) {
      await this.notifications.createNotification({
        recipientRole: 'SELLER',
        type: 'lease.reservation.paid',
        message: `Reservation payment received for ${title}`,
        data: { leadId: leaseLead.id, leaseListingId: leaseLead.leaseListingId, brokerId: leaseLead.brokerId },
        actorId: leaseLead.id,
      });
    }

    await this.notifications.createNotification({
      recipientRole: 'ADMIN',
      type: 'lease.reservation.paid',
      message: `Lease reservation payment received for ${title}`,
      data: {
        leadId: leaseLead.id,
        leaseListingId: leaseLead.leaseListingId,
        dealerId: leaseLead.dealerId,
        brokerId: leaseLead.brokerId,
      },
      actorId: leaseLead.id,
    });
  }
}
