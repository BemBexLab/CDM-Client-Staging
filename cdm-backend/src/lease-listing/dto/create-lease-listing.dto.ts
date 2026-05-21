import { IsString, IsNumber, IsOptional, IsArray, IsEnum } from 'class-validator';
import { ListingStatus } from '@prisma/client';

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

    @IsNumber()
    monthlyPayment: number;

    @IsNumber()
    dueAtSigning: number;

    @IsNumber()
    leaseTermMonths: number;

    @IsNumber()
    mileagePerYear: number;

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
