import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class PopularQueryDto {
  @ApiPropertyOptional({
    description: 'Language filter for popular content',
    example: 'ar',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Number of items to return',
    default: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : 10))
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;

  @ApiPropertyOptional({
    description: 'Time period for popular content (days)',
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

export class PopularSearchDto {
  @ApiPropertyOptional({
    description: 'Search query to increment popularity',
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
}

export class SearchSuggestionDto {
  @ApiPropertyOptional({
    description: 'Suggestion text',
    example: 'بودكاست تاريخ',
  })
  @IsString()
  suggestion!: string;

  @ApiPropertyOptional({
    description: 'Language of the suggestion',
    example: 'ar',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Type of suggestion',
    example: 'query',
    enum: ['query', 'entity', 'tag'],
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'Entity ID if it\'s an entity suggestion',
  })
  @IsOptional()
  @IsString()
  entityId?: string;
}
