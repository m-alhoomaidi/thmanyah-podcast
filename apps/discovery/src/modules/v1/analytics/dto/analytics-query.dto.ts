import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsDateString, IsInt, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class AnalyticsQueryDto {
  @ApiPropertyOptional({
    description: 'Language filter for analytics',
    example: 'ar',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Start date for analytics range (ISO string)',
    example: '2024-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for analytics range (ISO string)',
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
}

export class SearchAnalyticsDto {
  @ApiPropertyOptional({
    description: 'Search query to track',
    example: 'بودكاست تاريخ',
  })
  @IsString()
  query!: string;

  @ApiPropertyOptional({
    description: 'Language of the search',
    example: 'ar',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Number of results returned',
    default: 0,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 0))
  @Type(() => Number)
  @IsInt()
  @Min(0)
  resultsCount: number = 0;

  @ApiPropertyOptional({
    description: 'Search time in milliseconds',
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @Type(() => Number)
  @IsInt()
  @Min(0)
  searchTime?: number;

  @ApiPropertyOptional({
    description: 'User ID for tracking',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    description: 'IP address for analytics',
  })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({
    description: 'User agent for analytics',
  })
  @IsOptional()
  @IsString()
  userAgent?: string;
}
