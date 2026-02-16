import { IsString, IsInt, IsBoolean, IsArray, IsEmail, IsOptional, Min } from 'class-validator';

export class CreateTradeInDto {
    @IsString()
    stateOfRegistration: string;

    @IsString()
    licensePlateOrVin: string;

    @IsString()
    zipCode: string;

    @IsInt()
    @Min(1900)
    year: number;

    @IsString()
    make: string;

    @IsString()
    model: string;

    @IsString()
    vin: string;

    @IsString()
    @IsOptional()
    trim?: string;

    @IsInt()
    @Min(0)
    mileage: number;

    @IsBoolean()
    mileageConfirmed: boolean;

    @IsString()
    @IsOptional()
    exteriorColor?: string;

    @IsArray()
    @IsString({ each: true })
    options: string[];

    @IsString()
    ownershipStatus: string;

    @IsString()
    accidentHistory: string;

    @IsString()
    carCondition: string;

    @IsString()
    tireCondition: string;

    @IsBoolean()
    wheelDamage: boolean;

    @IsBoolean()
    mechanicalDefects: boolean;

    @IsBoolean()
    drivingIssues: boolean;

    @IsBoolean()
    exteriorDamage: boolean;

    @IsBoolean()
    windshieldIssues: boolean;

    @IsBoolean()
    aftermarketParts: boolean;

    @IsBoolean()
    smokedIn: boolean;

    @IsString()
    numberOfKeys: string;

    @IsBoolean()
    considerTradeIn: boolean;

    @IsArray()
    @IsString({ each: true })
    interestedIn: string[];

    @IsString()
    @IsOptional()
    lookingFor?: string;

    @IsString()
    firstName: string;

    @IsString()
    lastName: string;

    @IsString()
    phone: string;

    @IsEmail()
    email: string;
}