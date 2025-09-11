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
