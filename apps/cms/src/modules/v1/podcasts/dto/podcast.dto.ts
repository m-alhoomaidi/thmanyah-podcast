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

  @ApiPropertyOptional({ example: 'podcasts/covers/thmanya-cover.jpg' })
  @IsOptional()
  @IsString()
  coverKey?: string;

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

  @ApiPropertyOptional({ example: 'podcasts/covers/thmanya-cover-updated.jpg' })
  @IsOptional()
  @IsString()
  coverKey?: string;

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

export class PodcastResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({
    example: {
      ar: 'ثمانية البودكاست',
      en: 'Thmanya Podcast',
    },
    description: 'Podcast title in multiple languages',
  })
  title: object;

  @ApiProperty()
  slug: string;

  @ApiPropertyOptional({
    example: {
      ar: 'بودكاست ثمانية يناقش قضايا مهمة في المجتمع',
      en: 'Thmanya podcast discusses important societal issues',
    },
    description: 'Podcast description in multiple languages',
  })
  description?: object;

  @ApiPropertyOptional()
  coverKey?: string;

  @ApiPropertyOptional()
  category?: string;

  @ApiProperty()
  language: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  seasons?: any[];

  @ApiPropertyOptional()
  episodes?: any[];
}

