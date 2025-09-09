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

  // Internal MinIO Storage (when mediaSourceType = INTERNAL)
  @ApiPropertyOptional({ example: 'episodes/thumbs/episode-thumb.jpg' })
  @IsOptional()
  @IsString()
  thumbKey?: string;

  @ApiPropertyOptional({ example: 'episodes/media/episode-audio.mp3' })
  @IsOptional()
  @IsString()
  mediaKey?: string;

  @ApiPropertyOptional({ example: 'episodes/captions/episode-captions.vtt' })
  @IsOptional()
  @IsString()
  captionsKey?: string;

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

  @ApiPropertyOptional({ example: 'episodes/thumbs/episode-thumb-updated.jpg' })
  @IsOptional()
  @IsString()
  thumbKey?: string;

  @ApiPropertyOptional({ example: 'episodes/media/episode-audio-updated.mp3' })
  @IsOptional()
  @IsString()
  mediaKey?: string;

  @ApiPropertyOptional({ example: 'Updated transcript...' })
  @IsOptional()
  @IsString()
  transcript?: string;

  @ApiPropertyOptional({
    example: 'episodes/captions/episode-captions-updated.vtt',
  })
  @IsOptional()
  @IsString()
  captionsKey?: string;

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

export class CreatePersonDto {
  @ApiProperty({
    example: {
      ar: 'أحمد محمد',
      en: 'Ahmed Mohammed',
    },
    description: 'Person name in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Name in Arabic' },
      en: { type: 'string', description: 'Name in English' },
    },
  })
  @IsObject()
  @ValidateNested()
  @Type(() => MultilingualContentDto)
  name: MultilingualContentDto;

  @ApiPropertyOptional({ example: 'host' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  role?: string;

  @ApiPropertyOptional({
    example: {
      ar: 'مقدم برامج ومؤسس شركة...',
      en: 'TV host and company founder...',
    },
    description: 'Person biography in multiple languages',
    type: 'object',
    properties: {
      ar: { type: 'string', description: 'Bio in Arabic' },
      en: { type: 'string', description: 'Bio in English' },
    },
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => OptionalMultilingualContentDto)
  bio?: OptionalMultilingualContentDto;

  @ApiPropertyOptional({ example: 'people/avatars/ahmed-avatar.jpg' })
  @IsOptional()
  @IsString()
  avatarKey?: string;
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

export class EpisodeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty({ enum: PublishStatus })
  status: PublishStatus;

  @ApiPropertyOptional()
  publishAt?: Date;

  @ApiPropertyOptional()
  durationSec?: number;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  metadata?: any;

  @ApiPropertyOptional()
  thumbKey?: string;

  @ApiPropertyOptional()
  mediaKey?: string;

  @ApiPropertyOptional()
  transcript?: string;

  @ApiPropertyOptional()
  captionsKey?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  podcast?: any;

  @ApiPropertyOptional()
  season?: any;

  @ApiPropertyOptional()
  people?: any[];

  @ApiPropertyOptional()
  tags?: any[];
}
