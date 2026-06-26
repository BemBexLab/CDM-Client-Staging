import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { ConfirmLeaseReservationDto } from './dto/confirm-lease-reservation.dto';
import { CreateLeaseReservationDto } from './dto/create-lease-reservation.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('lease-reservation')
  async createLeaseReservation(@Body() dto: CreateLeaseReservationDto) {
    return this.paymentsService.createLeaseReservation(dto);
  }

  @Post('lease-reservation/confirm')
  async confirmLeaseReservation(@Body() dto: ConfirmLeaseReservationDto) {
    return this.paymentsService.confirmLeaseReservation(dto.paymentIntentId);
  }

  @Post('stripe/webhook')
  @HttpCode(200)
  async handleStripeWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') stripeSignature?: string,
  ) {
    if (!stripeSignature) {
      throw new BadRequestException('Missing Stripe signature');
    }

    return this.paymentsService.handleWebhook(req.rawBody, stripeSignature);
  }
}
