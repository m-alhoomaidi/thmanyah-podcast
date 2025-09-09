import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Transform } from 'class-transformer';

export enum SortBy {
  RELEVANCE = 'relevance',
  PUBLISH_DATE = 'publishDate',
  DURATION = 'duration',
  TITLE = 'title',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class SearchEpisodesDto {
  @ApiPropertyOptional({ example: 'تكنولوجيا', description: 'Search query' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({
    example: 'podcast-id-123',
    description: 'Filter by podcast ID',
  })
  @IsOptional()
  @IsString()
  podcastId?: string;

  @ApiPropertyOptional({
    example: 'season-id-123',
    description: 'Filter by season ID',
  })
  @IsOptional()
  @IsString()
  seasonId?: string;

  @ApiPropertyOptional({
    example: 'Technology',
    description: 'Filter by category',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 'ar', description: 'Filter by language' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    example: 'tag-id-123',
    description: 'Filter by tag ID',
  })
  @IsOptional()
  @IsString()
  tagId?: string;

  @ApiPropertyOptional({
    example: 'person-id-123',
    description: 'Filter by person ID',
  })
  @IsOptional()
  @IsString()
  personId?: string;

  @ApiPropertyOptional({
    example: 60,
    description: 'Minimum duration in seconds',
    minimum: 0,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  minDuration?: number;

  @ApiPropertyOptional({
    example: 3600,
    description: 'Maximum duration in seconds',
    minimum: 0,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  maxDuration?: number;

  @ApiPropertyOptional({
    example: '2024-01-01',
    description: 'Filter episodes published after this date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsString()
  publishedAfter?: string;

  @ApiPropertyOptional({
    example: '2024-12-31',
    description: 'Filter episodes published before this date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsString()
  publishedBefore?: string;

  @ApiPropertyOptional({
    enum: SortBy,
    example: SortBy.PUBLISH_DATE,
    description: 'Sort by field',
  })
  @IsOptional()
  @IsEnum(SortBy)
  sortBy?: SortBy;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    description: 'Sort order',
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder;

  @ApiPropertyOptional({
    example: 1,
    description: 'Page number',
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    example: 20,
    description: 'Items per page',
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class EpisodeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  publishAt: Date;

  @ApiPropertyOptional()
  durationSec?: number;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  thumbKey?: string;

  @ApiPropertyOptional()
  mediaKey?: string;

  @ApiPropertyOptional()
  podcast?: {
    id: string;
    title: string;
    slug: string;
    category?: string;
    language: string;
    coverKey?: string;
  };

  @ApiPropertyOptional()
  season?: {
    id: string;
    number: number;
  };

  @ApiPropertyOptional()
  people?: Array<{
    id: string;
    name: string;
    role?: string;
    avatarKey?: string;
  }>;

  @ApiPropertyOptional()
  tags?: Array<{
    id: string;
    name: string;
  }>;
}

export class SearchResponseDto {
  @ApiProperty({ type: [EpisodeResponseDto] })
  episodes: EpisodeResponseDto[];

  @ApiProperty()
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };

  @ApiPropertyOptional()
  facets?: {
    categories: Array<{ name: string; count: number }>;
    languages: Array<{ name: string; count: number }>;
    podcasts: Array<{ id: string; title: string; count: number }>;
    tags: Array<{ id: string; name: string; count: number }>;
    people: Array<{ id: string; name: string; count: number }>;
  };

  @ApiPropertyOptional()
  searchMetadata?: {
    query?: string;
    searchTime: number;
    totalResults: number;
  };
}

export class PodcastsResponseDto {
  @ApiProperty()
  podcasts: Array<{
    id: string;
    title: string;
    slug: string;
    description?: string;
    coverKey?: string;
    category?: string;
    language: string;
    episodeCount: number;
    latestEpisode?: {
      id: string;
      title: string;
      publishAt: Date;
    };
  }>;

  @ApiProperty()
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class PodcastDetailResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  coverKey?: string;

  @ApiPropertyOptional()
  category?: string;

  @ApiProperty()
  language: string;

  @ApiProperty()
  seasons: Array<{
    id: string;
    number: number;
    episodeCount: number;
  }>;

  @ApiProperty()
  recentEpisodes: EpisodeResponseDto[];

  @ApiProperty()
  stats: {
    totalEpisodes: number;
    totalSeasons: number;
    totalDuration?: number;
  };
}

