import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class MetricsQueryDto {
  @ApiPropertyOptional({
    description: 'Language filter for metrics',
    example: 'ar',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Start date for metrics range (ISO string)',
    example: '2024-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for metrics range (ISO string)',
    example: '2024-12-31T23:59:59.999Z',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 1))
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 20))
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiPropertyOptional({
    description: 'Time period for metrics (days)',
    default: 30,
    minimum: 1,
    maximum: 365,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 30))
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(365)
  days: number = 30;
}

export class SearchMetricsDto {
  @ApiPropertyOptional({
    description: 'Date for the metrics (ISO string)',
    example: '2024-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({
    description: 'Total number of searches',
    default: 0,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 0))
  @Type(() => Number)
  @IsInt()
  @Min(0)
  totalSearches: number = 0;

  @ApiPropertyOptional({
    description: 'Average search time in milliseconds',
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @Type(() => Number)
  @Min(0)
  avgSearchTime?: number;

  @ApiPropertyOptional({
    description: 'Total number of results returned',
    default: 0,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 0))
  @Type(() => Number)
  @IsInt()
  @Min(0)
  totalResults: number = 0;

  @ApiPropertyOptional({
    description: 'Average number of results per search',
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @Type(() => Number)
  @Min(0)
  avgResults?: number;

  @ApiPropertyOptional({
    description: 'Language of the metrics',
    example: 'ar',
  })
  @IsOptional()
  @IsString()
  language?: string;
}

