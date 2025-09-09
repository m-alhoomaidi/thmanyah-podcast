import {
  Controller,
  Get,
  Query,
  Param,
  NotFoundException,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { SearchService } from './search.service';
import {
  SearchEpisodesDto,
  SearchResponseDto,
  PodcastsResponseDto,
  PodcastDetailResponseDto,
  EpisodeResponseDto,
} from './dto/search.dto';

@ApiTags('Discovery')
@Controller()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('search/episodes')
  @ApiOperation({
    summary: 'Search published episodes',
    description:
      'Search and filter through published episodes with advanced filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Episodes found successfully',
    type: SearchResponseDto,
  })
  async searchEpisodes(@Query() searchDto: SearchEpisodesDto) {
    return this.searchService.searchEpisodes(searchDto);
  }

  @Get('podcasts')
  @ApiOperation({
    summary: 'Get all podcasts',
    description:
      'Get list of all podcasts with basic information and episode counts',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({
    name: 'category',
    required: false,
    type: String,
    example: 'Technology',
  })
  @ApiQuery({ name: 'language', required: false, type: String, example: 'ar' })
  @ApiResponse({
    status: 200,
    description: 'Podcasts retrieved successfully',
    type: PodcastsResponseDto,
  })
  async getAllPodcasts(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('category') category?: string,
    @Query('language') language?: string,
  ) {
    return this.searchService.getAllPodcasts(page, limit, category, language);
  }

  @Get('podcasts/:slugOrId')
  @ApiOperation({
    summary: 'Get podcast details',
    description:
      'Get detailed podcast information including seasons and recent episodes',
  })
  @ApiParam({
    name: 'slugOrId',
    description: 'Podcast slug or ID',
    example: 'thmanya-podcast',
  })
  @ApiResponse({
    status: 200,
    description: 'Podcast found successfully',
    type: PodcastDetailResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Podcast not found' })
  async getPodcastDetail(@Param('slugOrId') slugOrId: string) {
    const podcast = await this.searchService.getPodcastDetail(slugOrId);
    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }
    return podcast;
  }

  @Get('episodes/:slugOrId')
  @ApiOperation({
    summary: 'Get episode details',
    description:
      'Get detailed episode information including transcript and metadata',
  })
  @ApiParam({
    name: 'slugOrId',
    description: 'Episode slug or ID',
    example: 'episode-about-technology',
  })
  @ApiResponse({
    status: 200,
    description: 'Episode found successfully',
    type: EpisodeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Episode not found' })
  async getEpisodeDetail(@Param('slugOrId') slugOrId: string) {
    const episode = await this.searchService.getEpisodeDetail(slugOrId);
    if (!episode) {
      throw new NotFoundException('Episode not found');
    }
    return episode;
  }

  @Get('podcasts/:podcastId/episodes')
  @ApiOperation({
    summary: 'Get episodes for a specific podcast',
    description:
      'Get all published episodes for a specific podcast with pagination',
  })
  @ApiParam({ name: 'podcastId', description: 'Podcast ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({
    name: 'seasonId',
    required: false,
    type: String,
    description: 'Filter by season',
  })
  @ApiResponse({
    status: 200,
    description: 'Episodes retrieved successfully',
    type: SearchResponseDto,
  })
  async getPodcastEpisodes(
    @Param('podcastId') podcastId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('seasonId') seasonId?: string,
  ) {
    const searchDto: SearchEpisodesDto = {
      podcastId,
      seasonId,
      page,
      limit,
      sortBy: 'publishDate' as any,
      sortOrder: 'desc' as any,
    };
    return this.searchService.searchEpisodes(searchDto);
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  healthCheck() {
    return {
      status: 'ok',
      service: 'Discovery API',
      timestamp: new Date().toISOString(),
    };
  }
}

