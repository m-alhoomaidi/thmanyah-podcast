import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SearchQueryDto } from './dto/search-query.dto';
import { SearchService } from './search.service';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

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
}
