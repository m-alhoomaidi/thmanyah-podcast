import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDate,
  IsArray,
  ValidateNested,
  MaxLength,
  Min,
  IsUrl,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  MultilingualContentDto,
  OptionalMultilingualContentDto,
} from '@thmanya/backend-core';

export enum PublishStatus {
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum MediaSourceType {
  INTERNAL = 'INTERNAL',
  YOUTUBE = 'YOUTUBE',
  SPOTIFY = 'SPOTIFY',
  APPLE_PODCASTS = 'APPLE_PODCASTS',
  GOOGLE_PODCASTS = 'GOOGLE_PODCASTS',
  SOUNDCLOUD = 'SOUNDCLOUD',
  EXTERNAL_URL = 'EXTERNAL_URL',
}

export class PersonAssignmentDto {
  @ApiProperty({ example: 'person-id-123' })
  @IsString()
  @IsNotEmpty()
  personId: string;

  @ApiPropertyOptional({ example: 'guest' })
  @IsOptional()
  @IsString()
  role?: string;
}

export class TagAssignmentDto {
  @ApiProperty({ example: 'tag-id-123' })
  @IsString()
  @IsNotEmpty()
  tagId: string;
}

export class CreateEpisodeDto {
  @ApiProperty({
    example: {
      ar: 'حلقة رائعة عن التكنولوجيا',
      en: 'Great Episode About Technology',
    },
    description: 'Episode title in multiple languages',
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

  @ApiProperty({ example: 'episode-about-technology' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  slug: string;

  @ApiProperty({ enum: PublishStatus, example: PublishStatus.DRAFT })
  @IsEnum(PublishStatus)
  status: PublishStatus;

  @ApiPropertyOptional({ example: '2024-01-15T10:00:00Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  publishAt?: Date;

  @ApiPropertyOptional({ example: 3600 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  durationSec?: number;

  @ApiPropertyOptional({
    example: {
      ar: 'ملخص قصير للحلقة',
      en: 'Short episode summary',
    },
    description: 'Episode summary in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Summary in Arabic' },
      en: { type: 'string', description: 'Summary in English' },
    },
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => OptionalMultilingualContentDto)
  summary?: OptionalMultilingualContentDto;

  @ApiPropertyOptional({
    example: {
      ar: 'وصف مفصل للحلقة...',
      en: 'Detailed episode description...',
    },
    description: 'Episode description in multiple languages',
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

  @ApiPropertyOptional({ example: { chapters: [], notes: [] } })
  @IsOptional()
  metadata?: any;

  @ApiPropertyOptional({ example: 'podcast-id-123' })
  @IsOptional()
  @IsString()
  podcastId?: string;

  @ApiPropertyOptional({ example: 'season-id-123' })
  @IsOptional()
  @IsString()
  seasonId?: string;

  // Media Source Configuration
  @ApiProperty({
    enum: MediaSourceType,
    example: MediaSourceType.INTERNAL,
    description: 'Source type for the episode media',
  })
  @IsEnum(MediaSourceType)
  mediaSourceType: MediaSourceType;

  // External URLs (when mediaSourceType != INTERNAL)
  @ApiPropertyOptional({
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    description: 'External URL for YouTube, Spotify, etc.',
  })
  @IsOptional()
  @IsUrl()
  externalUrl?: string;

  @ApiPropertyOptional({
    example: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    description: 'External thumbnail URL',
  })
  @IsOptional()
  @IsUrl()
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/captions.vtt',
    description: 'External captions URL',
  })
  @IsOptional()
  @IsUrl()
  captionsUrl?: string;

  // Common fields
  @ApiPropertyOptional({ example: 'This is the transcript...' })
  @IsOptional()
  @IsString()
  transcript?: string;

  // External platform metadata
  @ApiPropertyOptional({
    example: 'dQw4w9WgXcQ',
    description:
      'External platform ID (YouTube video ID, Spotify episode ID, etc.)',
  })
  @IsOptional()
  @IsString()
  externalId?: string;

  @ApiPropertyOptional({
    example: { views: 1000000, likes: 50000 },
    description: 'Platform-specific metadata',
  })
  @IsOptional()
  platformMetadata?: any;

  @ApiPropertyOptional({ type: [PersonAssignmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PersonAssignmentDto)
  people?: PersonAssignmentDto[];

  @ApiPropertyOptional({ type: [TagAssignmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TagAssignmentDto)
  tags?: TagAssignmentDto[];
}

export class UpdateEpisodeDto {
  @ApiPropertyOptional({
    example: {
      ar: 'حلقة محدثة عن التكنولوجيا',
      en: 'Updated Episode About Technology',
    },
    description: 'Updated episode title in multiple languages',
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
    enum: PublishStatus,
    example: PublishStatus.PUBLISHED,
  })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;

  @ApiPropertyOptional({ example: '2024-01-15T10:00:00Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  publishAt?: Date;

  @ApiPropertyOptional({ example: 3600 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  durationSec?: number;

  @ApiPropertyOptional({ example: 'ملخص محدث للحلقة' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @ApiPropertyOptional({ example: 'وصف محدث للحلقة...' })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: any;

  @ApiPropertyOptional({ example: 'podcast-id-123' })
  @IsOptional()
  @IsString()
  podcastId?: string;

  @ApiPropertyOptional({ example: 'season-id-123' })
  @IsOptional()
  @IsString()
  seasonId?: string;

  @ApiPropertyOptional({ example: 'Updated transcript...' })
  @IsOptional()
  @IsString()
  transcript?: string;

  @ApiPropertyOptional({ type: [PersonAssignmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PersonAssignmentDto)
  people?: PersonAssignmentDto[];

  @ApiPropertyOptional({ type: [TagAssignmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TagAssignmentDto)
  tags?: TagAssignmentDto[];
}

export class CreateTagDto {
  @ApiProperty({
    example: {
      ar: 'تكنولوجيا',
      en: 'Technology',
    },
    description: 'Tag name in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Tag name in Arabic' },
      en: { type: 'string', description: 'Tag name in English' },
    },
  })
  @IsObject()
  @ValidateNested()
  @Type(() => MultilingualContentDto)
  name: MultilingualContentDto;
}

export class UpdateTagDto {
  @ApiPropertyOptional({
    example: {
      ar: 'تكنولوجيا محدث',
      en: 'Updated Technology',
    },
    description: 'Updated tag name in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Tag name in Arabic' },
      en: { type: 'string', description: 'Tag name in English' },
    },
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => OptionalMultilingualContentDto)
  name?: OptionalMultilingualContentDto;
}

// Base response DTOs for nested objects
export class PersonResponseDto {
  @ApiProperty({
    example: 'person-id-123',
    description: 'Unique identifier for the person',
  })
  id: string;

  @ApiProperty({
    example: 'أحمد محمد',
    description: 'Person name in the requested language',
  })
  name: string;

  @ApiPropertyOptional({
    example: 'host',
    description: 'Role of the person in the episode',
  })
  role?: string;

  @ApiPropertyOptional({
    example: 'مقدم برامج ومؤسس شركة...',
    description: 'Person biography in the requested language',
  })
  bio?: string;

  @ApiPropertyOptional({
    example: 'people/avatars/ahmed-avatar.jpg',
    description: 'URL to person avatar image',
  })
  avatarUrl?: string;
}

export class TagResponseDto {
  @ApiProperty({
    example: 'tag-id-123',
    description: 'Unique identifier for the tag',
  })
  id: string;

  @ApiProperty({
    example: 'تكنولوجيا',
    description: 'Tag name in the requested language',
  })
  name: string;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the tag was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the tag was last updated',
  })
  updatedAt: Date;
}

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
}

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
}

// Main Episode Response DTO
export class EpisodeResponseDto {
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
    enum: PublishStatus,
    example: PublishStatus.PUBLISHED,
    description: 'Current publication status of the episode',
  })
  status: PublishStatus;

  @ApiPropertyOptional({
    example: '2024-01-15T10:00:00Z',
    description: 'Scheduled or actual publication date',
  })
  publishAt?: Date;

  @ApiPropertyOptional({
    example: 3600,
    description: 'Episode duration in seconds',
    minimum: 0,
  })
  durationSec?: number;

  @ApiPropertyOptional({
    example: 'ملخص قصير للحلقة',
    description: 'Episode summary in the requested language',
  })
  summary?: string;

  @ApiPropertyOptional({
    example: 'وصف مفصل للحلقة...',
    description: 'Episode description in the requested language',
  })
  description?: string;

  @ApiPropertyOptional({
    example: { chapters: [], notes: [] },
    description: 'Additional metadata for the episode',
  })
  metadata?: any;

  @ApiPropertyOptional({
    example: 'This is the transcript...',
    description: 'Full transcript of the episode',
  })
  transcript?: string;

  // Media Source Configuration
  @ApiProperty({
    enum: MediaSourceType,
    example: MediaSourceType.INTERNAL,
    description: 'Source type for the episode media',
  })
  mediaSourceType: MediaSourceType;

  @ApiPropertyOptional({
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    description: 'External URL for YouTube, Spotify, etc.',
  })
  externalUrl?: string;

  @ApiPropertyOptional({
    example: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    description: 'External thumbnail URL',
  })
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/captions.vtt',
    description: 'External captions URL',
  })
  captionsUrl?: string;

  @ApiPropertyOptional({
    example: 'dQw4w9WgXcQ',
    description:
      'External platform ID (YouTube video ID, Spotify episode ID, etc.)',
  })
  externalId?: string;

  @ApiPropertyOptional({
    example: { views: 1000000, likes: 50000 },
    description: 'Platform-specific metadata',
  })
  platformMetadata?: any;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the episode was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the episode was last updated',
  })
  updatedAt: Date;

  // Nested objects
  @ApiPropertyOptional({
    type: PodcastResponseDto,
    description: 'Podcast this episode belongs to',
  })
  podcast?: PodcastResponseDto;

  @ApiPropertyOptional({
    type: SeasonResponseDto,
    description: 'Season this episode belongs to',
  })
  season?: SeasonResponseDto;

  @ApiPropertyOptional({
    type: [PersonResponseDto],
    description: 'People associated with this episode',
  })
  people?: PersonResponseDto[];

  @ApiPropertyOptional({
    type: [TagResponseDto],
    description: 'Tags associated with this episode',
  })
  tags?: TagResponseDto[];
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

// Paginated response DTO
export class PaginatedEpisodeResponseDto {
  @ApiProperty({
    type: [EpisodeResponseDto],
    description: 'Array of episodes',
  })
  episodes: EpisodeResponseDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Pagination metadata',
  })
  pagination: PaginationDto;
}

// Batch response DTO
export class BatchEpisodeResponseDto {
  @ApiProperty({
    type: [EpisodeResponseDto],
    description: 'Array of episodes retrieved by batch',
  })
  episodes: EpisodeResponseDto[];
}

// Paginated Tag response DTO
export class PaginatedTagResponseDto {
  @ApiProperty({
    type: [TagResponseDto],
    description: 'Array of tags',
  })
  tags: TagResponseDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Pagination metadata',
  })
  pagination: PaginationDto;
}
