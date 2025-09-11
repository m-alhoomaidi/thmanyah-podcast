import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Transform } from 'class-transformer';

export enum MediaType {
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
  DOCUMENT = 'document',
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

export class PresignUrlDto {
  @ApiProperty({ example: 'episodes/audio/episode-123.mp3' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiPropertyOptional({ enum: MediaType, example: MediaType.AUDIO })
  @IsOptional()
  @IsEnum(MediaType)
  mediaType?: MediaType;

  @ApiPropertyOptional({
    example: 3600,
    description: 'URL expiration in seconds',
    minimum: 60,
    maximum: 86400,
  })
  @IsOptional()
  @IsNumber()
  @Min(60)
  @Max(86400)
  expiresIn?: number;
}

export class BulkDeleteDto {
  @ApiProperty({
    example: ['file1.jpg', 'file2.mp3'],
    description: 'Array of object keys to delete',
  })
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  keys: string[];
}

export class FileUploadDto {
  @ApiPropertyOptional({ enum: MediaType, example: MediaType.AUDIO })
  @IsOptional()
  @IsEnum(MediaType)
  @Transform(({ value }) => value || MediaType.DOCUMENT)
  mediaType?: MediaType;

  @ApiPropertyOptional({
    example: 'episodes/audio/',
    description: 'Storage path prefix',
  })
  @IsOptional()
  @IsString()
  folder?: string;
}

export class MediaUploadResponseDto {
  @ApiProperty({ example: 'episodes/audio/episode-123.mp3' })
  key: string;

  @ApiProperty({
    example: 'https://minio.example.com/bucket/episodes/audio/episode-123.mp3',
  })
  url: string;

  @ApiProperty({ example: 'episode-123.mp3' })
  originalName: string;

  @ApiProperty({ example: 1024000 })
  size: number;

  @ApiProperty({ example: 'audio/mpeg' })
  mimeType: string;

  @ApiProperty({ example: MediaType.AUDIO })
  mediaType: MediaType;
}

export class MediaDeleteResponseDto {
  @ApiProperty({ example: 'episodes/audio/episode-123.mp3' })
  key: string;

  @ApiProperty({ example: true })
  deleted: boolean;
}

export class BulkDeleteResponseDto {
  @ApiProperty({ type: [MediaDeleteResponseDto] })
  results: MediaDeleteResponseDto[];

  @ApiProperty({ example: 2 })
  deletedCount: number;

  @ApiProperty({ example: 0 })
  failedCount: number;
}
