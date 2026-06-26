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
  private readonly reservationFeeUsd = 200;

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

    const amount = await this.getReservationAmountInCents();
    const addressParts = [dto.address1, dto.city, dto.state, dto.zip].filter(Boolean);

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
        },
        description: `Lease reservation for ${listing.year} ${listing.make} ${listing.model}`.trim(),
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

    const leaseLead = await this.markReservationPaid(paymentIntent);

    return {
      ok: true,
      paymentIntentId: paymentIntent.id,
      leaseLeadId: leaseLead?.id ?? null,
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

  private async getReservationAmountInCents() {
    return Math.round(this.reservationFeeUsd * 100);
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
      return existingLead;
    }

    const updatedLead = await this.prisma.leaseLead.update({
      where: { id: leaseLeadId },
      data: {
        status: LeaseLeadStatus.Paid,
        message: `Lease reservation paid via Stripe (${paymentIntent.id})`,
      },
      include: { leaseListing: true },
    });

    await this.notifyReservationPaid(updatedLead).catch((error) => {
      this.logger.warn(`Failed to create reservation-paid notifications: ${error?.message || error}`);
    });

    return updatedLead;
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
