import { Controller, Post, Get, Body, Query, UseGuards, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ImportService } from './import.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString, IsOptional, IsBoolean, IsNumber, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class ImportFromUrlDto {
  @ApiProperty({ example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' })
  @IsUrl()
  url: string;

  @ApiProperty({ example: 'podcast-id-123' })
  @IsString()
  podcastId: string;

  @ApiPropertyOptional({ example: 'season-id-123' })
  @IsOptional()
  @IsString()
  seasonId?: string;

  @ApiPropertyOptional({ example: 'Custom Episode Title' })
  @IsOptional()
  @IsString()
  overrideTitle?: string;

  @ApiPropertyOptional({ example: 'Custom episode description' })
  @IsOptional()
  @IsString()
  overrideDescription?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  autoPublish?: boolean;
}

export class ImportFromPlaylistDto {
  @ApiProperty({ example: 'https://www.youtube.com/playlist?list=PLexample' })
  @IsUrl()
  playlistUrl: string;

  @ApiProperty({ example: 'podcast-id-123' })
  @IsString()
  podcastId: string;

  @ApiPropertyOptional({ example: 'season-id-123' })
  @IsOptional()
  @IsString()
  seasonId?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  maxEpisodes?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  autoPublish?: boolean;
}

@ApiTags('Import')
@Controller('import')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('bearer')
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  @Post('from-url')
  @ApiOperation({
    summary: 'Import single episode from external URL',
    description: 'Import an episode from YouTube, Spotify, or other platforms',
  })
  @ApiResponse({ status: 201, description: 'Episode imported successfully' })
  @ApiResponse({ status: 400, description: 'Invalid URL or import failed' })
  async importFromUrl(@Body() importDto: ImportFromUrlDto): Promise<any> {
    return this.importService.importFromUrl(
      importDto.url,
      importDto.podcastId,
      {
        seasonId: importDto.seasonId,
        overrideTitle: importDto.overrideTitle,
        overrideDescription: importDto.overrideDescription,
        autoPublish: importDto.autoPublish,
      },
    );
  }

  @Post('from-playlist')
  @ApiOperation({
    summary: 'Import multiple episodes from playlist/channel',
    description:
      'Import episodes from YouTube playlist, Spotify show, or RSS feed',
  })
  @ApiResponse({ status: 201, description: 'Playlist import initiated' })
  @ApiResponse({ status: 400, description: 'Invalid playlist URL' })
  async importFromPlaylist(@Body() importDto: ImportFromPlaylistDto) {
    return this.importService.importFromPlaylist(
      importDto.playlistUrl,
      importDto.podcastId,
      {
        seasonId: importDto.seasonId,
        maxEpisodes: importDto.maxEpisodes,
        autoPublish: importDto.autoPublish,
      },
    );
  }

  @Post('sync-external/:podcastId')
  @ApiOperation({
    summary: 'Sync external episodes with latest metadata',
    description: 'Update metadata for episodes from external platforms',
  })
  @ApiResponse({ status: 200, description: 'Sync completed' })
  async syncExternalEpisodes(@Param('podcastId') podcastId?: string) {
    return this.importService.syncExternalEpisodes(podcastId);
  }

  @Get('stats/:podcastId')
  @ApiOperation({
    summary: 'Get import statistics',
    description: 'Get statistics about imported content by source',
  })
  @ApiResponse({ status: 200, description: 'Import statistics' })
  async getImportStats(@Param('podcastId') podcastId?: string) {
    return this.importService.getImportStats(podcastId);
  }
}
