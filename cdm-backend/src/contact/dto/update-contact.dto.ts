import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateContactDto {
    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string | null;

    @IsOptional()
    @IsString()
    phone?: string | null;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    message?: string;
}
