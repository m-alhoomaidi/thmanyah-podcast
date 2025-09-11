import {
  Controller,
  Get,
  Query,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { ApiOkResponse, ApiQuery, ApiTags, ApiParam } from '@nestjs/swagger';
import { SearchQueryDto } from './dto/search-query.dto';
import { SearchService } from './search.service';
import { CmsService } from '../../../providers/cms/cms.service';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly cmsService: CmsService,
  ) {}

  @Get('search')
  @ApiOkResponse({ description: 'Full-text search over programs/episodes' })
  @ApiQuery({ name: 'q', required: true, description: 'Search text' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (1+)',
    schema: { default: 1 },
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page (<=50)',
    schema: { default: 20 },
  })
  async search(@Query() dto: SearchQueryDto) {
    const q = (dto.q ?? '').trim();
    if (!q) throw new BadRequestException('q is required');

    const limit = Math.min(Math.max(dto.limit || 20, 1), 50);
    const page = Math.max(dto.page || 1, 1);

    const result = await this.searchService.search({ q, page, limit });

    return {
      query: q,
      page,
      limit,
      total: result.total,
      hasMore: page * limit < result.total,
      items: result.items,
    };
  }

  @Get('item/:type/:id')
  @ApiOkResponse({
    description: 'Get full data for a specific item by ID and type',
  })
  @ApiParam({
    name: 'type',
    enum: ['podcast', 'episode'],
    description: 'Type of item',
  })
  @ApiParam({ name: 'id', description: 'Item ID' })
  async getItem(@Param('type') type: string, @Param('id') id: string) {
    if (!['podcast', 'episode'].includes(type)) {
      throw new BadRequestException(
        'Type must be either "podcast" or "episode"',
      );
    }

    if (!id?.trim()) {
      throw new BadRequestException('ID is required');
    }

    try {
      if (type === 'episode') {
        const episode = await this.cmsService.getEpisode(id);
        if (!episode) {
          throw new BadRequestException(`Episode with ID ${id} not found`);
        }
        return { type: 'episode', data: episode };
      } else {
        const podcast = await this.cmsService.getPodcast(id);
        if (!podcast) {
          throw new BadRequestException(`Podcast with ID ${id} not found`);
        }
        return { type: 'podcast', data: podcast };
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch ${type} with ID ${id}`);
    }
  }
}
