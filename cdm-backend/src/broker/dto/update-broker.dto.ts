import { IsOptional, IsString, IsEmail, IsInt, Min } from 'class-validator';

export class UpdateBrokerDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  fakePhone?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  profileImage?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  zip?: string;

  @IsOptional()
  @IsEmail()
  leadEmail?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  brokerListingLimit?: number;
}
