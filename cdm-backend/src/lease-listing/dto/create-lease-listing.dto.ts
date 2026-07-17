import { IsString, IsNumber, IsOptional, IsArray, IsEnum } from 'class-validator';
import { ListingStatus, VehicleType } from '@prisma/client';

export class CreateLeaseListingDto {
    @IsNumber()
    year: number;

    @IsString()
    make: string;

    @IsString()
    model: string;

    @IsString()
    @IsOptional()
    trim?: string;

    @IsEnum(VehicleType)
    @IsOptional()
    vehicleType?: VehicleType;

    @IsNumber()
    monthlyPayment: number;

    @IsNumber()
    dueAtSigning: number;

    @IsNumber()
    leaseTermMonths: number;

    @IsNumber()
    mileagePerYear: number;

    @IsNumber()
    @IsOptional()
    currentMiles?: number;

    @IsString()
    @IsOptional()
    dealsAvailable?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    photos?: string[];

    @IsString()
    @IsOptional()
    disclaimer?: string;

    @IsEnum(ListingStatus)
    @IsOptional()
    status?: ListingStatus;

    @IsString()
    @IsOptional()
    dealerId?: string; // for admin override
}
