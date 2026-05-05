import { IsString, IsNumber, IsOptional, IsArray } from 'class-validator';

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

    @IsString()
    @IsOptional()
    dealerId?: string; // for admin override
}
