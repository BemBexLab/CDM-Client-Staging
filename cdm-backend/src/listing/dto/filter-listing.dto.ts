import { IsString, IsNumber, IsOptional, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterListingDto {
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    makes?: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    models?: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    conditions?: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    engines?: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    bodyTypes?: string[];

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    minPrice?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    maxPrice?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    minMileage?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    maxMileage?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    minYear?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    maxYear?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number;
}
