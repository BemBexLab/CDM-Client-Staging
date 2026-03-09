import { IsString, IsNumber, IsOptional, IsArray } from 'class-validator';

export class CreateListingDto {
  @IsNumber() year: number;
  @IsString() make: string;
  @IsString() model: string;

  @IsString() @IsOptional() trim?: string;
  @IsString() @IsOptional() type?: string;       // Gas / EV
  @IsString() @IsOptional() engine?: string;
  @IsString() @IsOptional() description?: string;

  @IsNumber() price: number;                     // NUMERIC(12,2)
  @IsNumber() @IsOptional() mileage?: number;

  @IsString() @IsOptional() address?: string;
  @IsString() @IsOptional() zip?: string;
  @IsNumber() @IsOptional() latitude?: number;
  @IsNumber() @IsOptional() longitude?: number;
  @IsString() @IsOptional() exteriorColor?: string;
  @IsString() @IsOptional() interiorColor?: string;
  @IsString() @IsOptional() transmission?: string;
  @IsString() @IsOptional() fuelType?: string;
  @IsString() @IsOptional() condition?: string; // New / Used
  @IsString() @IsOptional() vin?: string;

  @IsString() @IsOptional() locationCity?: string;
  @IsString() @IsOptional() locationState?: string;
  @IsString() @IsOptional() locationCountry?: string;

  @IsString() @IsOptional() status?: 'Active' | 'Archived' | 'Sold';

  @IsArray() @IsString({ each: true }) @IsOptional()
  images?: string[];                             // add this

  @IsString()
  @IsOptional()
  dealerId?: string; // For admin-created listings: assign listing to this dealer

  @IsString() @IsOptional()
  stockNumber?: string;
}
