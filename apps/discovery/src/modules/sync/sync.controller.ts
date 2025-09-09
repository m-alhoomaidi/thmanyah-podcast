import {
  Controller,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { SyncService } from './sync.service';

// Simple internal service guard
export class InternalServiceGuard {
  canActivate(context: any): boolean {
    const request = context.switchToHttp().getRequest();
    const internalHeader = request.headers['x-internal-service'];
    return internalHeader === 'cms';
  }
}

@ApiTags('Internal Sync')
@Controller('internal/sync')
@UseGuards(InternalServiceGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('episode')
  @ApiOperation({
    summary: 'Sync episode data to search index (Internal only)',
  })
  @ApiHeader({ name: 'X-Internal-Service', description: 'Must be "cms"' })
  @ApiResponse({ status: 200, description: 'Episode synced successfully' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Internal service only',
  })
  async syncEpisode(
    @Body() episodeData: any,
    @Headers('x-internal-service') internalHeader: string,
  ) {
    if (internalHeader !== 'cms') {
      throw new UnauthorizedException('Internal service only');
    }

    const success = await this.syncService.syncEpisode(episodeData);
    return {
      success,
      message: success
        ? 'Episode synced successfully'
        : 'Failed to sync episode',
    };
  }

  @Post('podcast')
  @ApiOperation({
    summary: 'Sync podcast data to search index (Internal only)',
  })
  @ApiHeader({ name: 'X-Internal-Service', description: 'Must be "cms"' })
  @ApiResponse({ status: 200, description: 'Podcast synced successfully' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Internal service only',
  })
  async syncPodcast(
    @Body() podcastData: any,
    @Headers('x-internal-service') internalHeader: string,
  ) {
    if (internalHeader !== 'cms') {
      throw new UnauthorizedException('Internal service only');
    }

    const success = await this.syncService.syncPodcast(podcastData);
    return {
      success,
      message: success
        ? 'Podcast synced successfully'
        : 'Failed to sync podcast',
    };
  }

  @Delete('episode/:id')
  @ApiOperation({ summary: 'Delete episode from search index (Internal only)' })
  @ApiHeader({ name: 'X-Internal-Service', description: 'Must be "cms"' })
  @ApiResponse({ status: 200, description: 'Episode deleted successfully' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Internal service only',
  })
  async deleteEpisode(
    @Param('id') id: string,
    @Headers('x-internal-service') internalHeader: string,
  ) {
    if (internalHeader !== 'cms') {
      throw new UnauthorizedException('Internal service only');
    }

    const success = await this.syncService.deleteEpisode(id);
    return {
      success,
      message: success
        ? 'Episode deleted successfully'
        : 'Failed to delete episode',
    };
  }

  @Delete('podcast/:id')
  @ApiOperation({ summary: 'Delete podcast from search index (Internal only)' })
  @ApiHeader({ name: 'X-Internal-Service', description: 'Must be "cms"' })
  @ApiResponse({ status: 200, description: 'Podcast deleted successfully' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Internal service only',
  })
  async deletePodcast(
    @Param('id') id: string,
    @Headers('x-internal-service') internalHeader: string,
  ) {
    if (internalHeader !== 'cms') {
      throw new UnauthorizedException('Internal service only');
    }

    const success = await this.syncService.deletePodcast(id);
    return {
      success,
      message: success
        ? 'Podcast deleted successfully'
        : 'Failed to delete podcast',
    };
  }

  @Post('bulk-rebuild')
  @ApiOperation({
    summary: 'Rebuild entire search index from CMS data (Internal only)',
  })
  @ApiHeader({ name: 'X-Internal-Service', description: 'Must be "cms"' })
  @ApiResponse({ status: 200, description: 'Index rebuilt successfully' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Internal service only',
  })
  async bulkRebuild(@Headers('x-internal-service') internalHeader: string) {
    if (internalHeader !== 'cms') {
      throw new UnauthorizedException('Internal service only');
    }

    const result = await this.syncService.bulkRebuildIndex();
    return {
      success: true,
      message: 'Index rebuild initiated',
      ...result,
    };
  }
}

