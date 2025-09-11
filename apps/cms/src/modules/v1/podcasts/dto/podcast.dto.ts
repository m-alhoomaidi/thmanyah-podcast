import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  MaxLength,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  MultilingualContentDto,
  OptionalMultilingualContentDto,
} from '@thmanya/backend-core';

export class CreatePodcastDto {
  @ApiProperty({
    example: {
      ar: 'ثمانية البودكاست',
      en: 'Thmanya Podcast',
    },
    description: 'Podcast title in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Title in Arabic' },
      en: { type: 'string', description: 'Title in English' },
    },
  })
  @IsObject()
  @ValidateNested()
  @Type(() => MultilingualContentDto)
  title: MultilingualContentDto;

  @ApiProperty({ example: 'thmanya-podcast' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  slug: string;

  @ApiPropertyOptional({
    example: {
      ar: 'بودكاست ثمانية يناقش قضايا مهمة في المجتمع',
      en: 'Thmanya podcast discusses important societal issues',
    },
    description: 'Podcast description in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Description in Arabic' },
      en: { type: 'string', description: 'Description in English' },
    },
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => OptionalMultilingualContentDto)
  description?: OptionalMultilingualContentDto;

  

  @ApiPropertyOptional({ example: 'Technology' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({ example: 'ar', default: 'ar' })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  language?: string;
}

export class UpdatePodcastDto {
  @ApiPropertyOptional({
    example: {
      ar: 'ثمانية البودكاست - محدث',
      en: 'Thmanya Podcast - Updated',
    },
    description: 'Updated podcast title in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Title in Arabic' },
      en: { type: 'string', description: 'Title in English' },
    },
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => OptionalMultilingualContentDto)
  title?: OptionalMultilingualContentDto;

  @ApiPropertyOptional({
    example: {
      ar: 'بودكاست ثمانية يناقش قضايا مهمة في المجتمع - وصف محدث',
      en: 'Thmanya podcast discusses important societal issues - Updated description',
    },
    description: 'Updated podcast description in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Description in Arabic' },
      en: { type: 'string', description: 'Description in English' },
    },
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => OptionalMultilingualContentDto)
  description?: OptionalMultilingualContentDto;

  

  @ApiPropertyOptional({ example: 'Society' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({ example: 'ar' })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  language?: string;
}

export class CreateSeasonDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  number: number;
}

// Season Response DTO for nested objects
export class SeasonResponseDto {
  @ApiProperty({
    example: 'season-id-123',
    description: 'Unique identifier for the season',
  })
  id: string;

  @ApiProperty({ example: 1, description: 'Season number' })
  number: number;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the season was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the season was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    example: 10,
    description: 'Number of episodes in this season',
  })
  episodeCount?: number;
}

// Episode Summary DTO for nested objects
export class EpisodeSummaryDto {
  @ApiProperty({
    example: 'episode-id-123',
    description: 'Unique identifier for the episode',
  })
  id: string;

  @ApiProperty({
    example: 'حلقة رائعة عن التكنولوجيا',
    description: 'Episode title in the requested language',
  })
  title: string;

  @ApiProperty({
    example: 'episode-about-technology',
    description: 'URL-friendly identifier for the episode',
  })
  slug: string;

  @ApiProperty({
    enum: ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED'],
    example: 'PUBLISHED',
    description: 'Current publication status of the episode',
  })
  status: string;

  @ApiPropertyOptional({
    example: '2024-01-15T10:00:00Z',
    description: 'Scheduled or actual publication date',
  })
  publishAt?: Date;

  @ApiPropertyOptional({
    example: 3600,
    description: 'Episode duration in seconds',
  })
  durationSec?: number;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the episode was created',
  })
  createdAt: Date;
}

// Main Podcast Response DTO
export class PodcastResponseDto {
  @ApiProperty({
    example: 'podcast-id-123',
    description: 'Unique identifier for the podcast',
  })
  id: string;

  @ApiProperty({
    example: 'ثمانية البودكاست',
    description: 'Podcast title in the requested language',
  })
  title: string;

  @ApiProperty({
    example: 'thmanya-podcast',
    description: 'URL-friendly identifier for the podcast',
  })
  slug: string;

  @ApiPropertyOptional({
    example: 'بودكاست ثمانية يناقش قضايا مهمة في المجتمع',
    description: 'Podcast description in the requested language',
  })
  description?: string;

  @ApiPropertyOptional({
    example: 'Technology',
    description: 'Podcast category',
  })
  category?: string;

  @ApiProperty({
    example: 'ar',
    description: 'Primary language of the podcast',
  })
  language: string;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the podcast was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the podcast was last updated',
  })
  updatedAt: Date;

  // Nested objects
  @ApiPropertyOptional({
    type: [SeasonResponseDto],
    description: 'Seasons belonging to this podcast',
  })
  seasons?: SeasonResponseDto[];

  @ApiPropertyOptional({
    type: [EpisodeSummaryDto],
    description: 'Recent episodes from this podcast',
  })
  episodes?: EpisodeSummaryDto[];

  @ApiPropertyOptional({
    example: 5,
    description: 'Total number of seasons',
  })
  seasonCount?: number;

  @ApiPropertyOptional({
    example: 50,
    description: 'Total number of episodes',
  })
  episodeCount?: number;
}

// Pagination metadata DTO
export class PaginationDto {
  @ApiProperty({
    example: 1,
    description: 'Current page number',
  })
  page: number;

  @ApiProperty({
    example: 10,
    description: 'Number of items per page',
  })
  limit: number;

  @ApiProperty({
    example: 100,
    description: 'Total number of items',
  })
  total: number;

  @ApiProperty({
    example: 10,
    description: 'Total number of pages',
  })
  totalPages: number;

  @ApiProperty({
    example: true,
    description: 'Whether there are more pages available',
  })
  hasNext: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether there are previous pages available',
  })
  hasPrev: boolean;
}

// Paginated Podcast Response DTO
export class PaginatedPodcastResponseDto {
  @ApiProperty({
    type: [PodcastResponseDto],
    description: 'Array of podcasts',
  })
  podcasts: PodcastResponseDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Pagination metadata',
  })
  pagination: PaginationDto;
}

// Paginated Season Response DTO
export class PaginatedSeasonResponseDto {
  @ApiProperty({
    type: [SeasonResponseDto],
    description: 'Array of seasons',
  })
  seasons: SeasonResponseDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Pagination metadata',
  })
  pagination: PaginationDto;
}

