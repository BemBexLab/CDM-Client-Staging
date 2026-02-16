import { IsString, IsNumber, IsOptional, IsIn } from 'class-validator';

export class CreateFinanceEstimateDto {
  @IsString()
  listingId: string;

  @IsOptional()
  @IsString()
  dealerId?: string | null;

  // Contact info
  @IsString()
  name: string;

  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string | null;

  @IsOptional()
  @IsString()
  postcode?: string | null;

  @IsOptional()
  @IsString()
  message?: string | null;

  // Finance params
  @IsNumber()
  carPrice: number;

  @IsNumber()
  downPaymentAmount: number;

  @IsString()
  @IsIn(['percent', 'dollar'])
  downPaymentType: string;

  @IsNumber()
  tradeInValue: number;

  @IsNumber()
  amountOwed: number;

  @IsNumber()
  loanTermMonths: number;

  @IsString()
  creditScoreLabel: string;

  @IsNumber()
  estimatedApr: number;

  @IsNumber()
  monthlyPayment: number;
}
