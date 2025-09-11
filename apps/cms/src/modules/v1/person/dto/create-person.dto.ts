import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  MultilingualContentDto,
  OptionalMultilingualContentDto,
} from '@thmanya/backend-core';
import { Type } from 'class-transformer';
import {
  IsObject,
  MaxLength,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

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
  avatarUrl?: string;
}

// Person Response DTO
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

  @ApiPropertyOptional({ example: 'host', description: 'Role of the person' })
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

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the person was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-15T10:00:00Z',
    description: 'When the person was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    example: 15,
    description: 'Number of episodes this person has appeared in',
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

// Paginated Person Response DTO
export class PaginatedPersonResponseDto {
  @ApiProperty({
    type: [PersonResponseDto],
    description: 'Array of people',
  })
  people: PersonResponseDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Pagination metadata',
  })
  pagination: PaginationDto;
}
