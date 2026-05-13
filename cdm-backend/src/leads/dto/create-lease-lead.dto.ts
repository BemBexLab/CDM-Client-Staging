import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateLeaseLeadDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsNotEmpty()
    @IsString()
    listingId: string; // lease listing id

    @IsOptional()
    @IsString()
    dealerId?: string;

    @IsOptional()
    @IsString()
    address?: string;

    @IsOptional()
    @IsString()
    message?: string;
}
