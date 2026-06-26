import { IsString } from 'class-validator';

export class ConfirmLeaseReservationDto {
  @IsString()
  paymentIntentId: string;
}
