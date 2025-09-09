import { Controller, Get, Query, Post, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SearchService } from './search.service';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('episodes')
  @ApiOperation({
    summary: 'Search episodes using PostgreSQL full-text search',
  })
  @ApiQuery({ name: 'q', description: 'Search query' })
  @ApiQuery({
    name: 'lang',
    description: 'Language filter (ar, en)',
    required: false,
  })
  @ApiQuery({
    name: 'podcastId',
    description: 'Filter by podcast ID',
    required: false,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Results limit',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'offset',
    description: 'Results offset',
    required: false,
    type: Number,
  })
  async searchEpisodes(
    @Query('q') query: string,
    @Query('lang') lang?: string,
    @Query('podcastId') podcastId?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return await this.searchService.searchContent(query, {
      kind: 'episode',
      lang,
      podcastId,
      limit: limit || 20,
      offset: offset || 0,
    });
  }

  @Get('podcasts')
  @ApiOperation({
    summary: 'Search podcasts using PostgreSQL full-text search',
  })
  @ApiQuery({ name: 'q', description: 'Search query' })
  @ApiQuery({
    name: 'lang',
    description: 'Language filter (ar, en)',
    required: false,
  })
  async searchPodcasts(
    @Query('q') query: string,
    @Query('lang') lang?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return await this.searchService.searchContent(query, {
      kind: 'podcast',
      lang,
      limit: limit || 20,
      offset: offset || 0,
    });
  }

  @Get('multilingual')
  @ApiOperation({ summary: 'Search across all languages with preference' })
  @ApiQuery({ name: 'q', description: 'Search query' })
  @ApiQuery({
    name: 'preferredLang',
    description: 'Preferred language (ar, en)',
    required: false,
  })
  @ApiQuery({
    name: 'kind',
    description: 'Content type (episode, podcast)',
    required: false,
  })
  async searchMultilingual(
    @Query('q') query: string,
    @Query('preferredLang') preferredLang?: string,
    @Query('kind') kind?: 'episode' | 'podcast',
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return await this.searchService.searchMultilingual(
      query,
      preferredLang || 'ar',
      {
        kind,
        limit: limit || 20,
        offset: offset || 0,
      },
    );
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get search suggestions/autocomplete' })
  @ApiQuery({ name: 'q', description: 'Partial search query' })
  @ApiQuery({ name: 'lang', description: 'Language filter', required: false })
  async getSuggestions(
    @Query('q') query: string,
    @Query('lang') lang?: string,
    @Query('limit') limit?: number,
  ) {
    const suggestions = await this.searchService.getSuggestions(
      query,
      lang,
      limit || 10,
    );
    return { suggestions };
  }

  @Post('reindex/episode/:id')
  @ApiOperation({ summary: 'Manually reindex an episode' })
  async reindexEpisode(@Param('id') id: string) {
    const success = await this.searchService.indexEpisode(id);
    return {
      success,
      message: success
        ? 'Episode reindexed successfully'
        : 'Failed to reindex episode',
    };
  }

  @Post('reindex/podcast/:id')
  @ApiOperation({ summary: 'Manually reindex a podcast' })
  async reindexPodcast(@Param('id') id: string) {
    const success = await this.searchService.indexPodcast(id);
    return {
      success,
      message: success
        ? 'Podcast reindexed successfully'
        : 'Failed to reindex podcast',
    };
  }
}
