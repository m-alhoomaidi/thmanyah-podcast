import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { PodcastsService } from './podcasts.service';
import {
  CreatePodcastDto,
  UpdatePodcastDto,
  CreateSeasonDto,
  PodcastResponseDto,
  PaginatedPodcastResponseDto,
  SeasonResponseDto,
  PaginatedSeasonResponseDto,
} from './dto/podcast.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ConditionalAuthGuard } from '../auth/guards/conditional-auth.guard';
import { Internal } from '../auth/decorators/internal.decorator';

@ApiTags('Podcasts')
@Controller('podcasts')
@UseGuards(ConditionalAuthGuard)
@ApiBearerAuth('bearer')
export class PodcastsController {
  constructor(private readonly podcastsService: PodcastsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new podcast' })
  @ApiResponse({
    status: 201,
    description: 'Podcast created successfully',
    type: PodcastResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Podcast with this slug already exists',
  })
  create(@Body() createPodcastDto: CreatePodcastDto) {
    return this.podcastsService.create(createPodcastDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all podcasts with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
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
    type: PaginatedPodcastResponseDto,
  })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('category') category?: string,
    @Query('language') language?: string,
  ) {
    return this.podcastsService.findAll(page, limit, category, language);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get podcast by ID' })
  @ApiParam({ name: 'id', description: 'Podcast ID' })
  @ApiResponse({
    status: 200,
    description: 'Podcast found',
    type: PodcastResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Podcast not found' })
  findOne(@Param('id') id: string) {
    return this.podcastsService.findOne(id);
  }

  @Get('internal-api/:id')
  @Internal()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Get podcast by ID' })
  @ApiParam({ name: 'id', description: 'Podcast ID' })
  @ApiResponse({
    status: 200,
    description: 'Podcast found',
    type: PodcastResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Podcast not found' })
  fineOneInternal(@Param('id') id: string) {
    return this.podcastsService.findOne(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get podcast by slug' })
  @ApiParam({ name: 'slug', description: 'Podcast slug' })
  @ApiResponse({
    status: 200,
    description: 'Podcast found',
    type: PodcastResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Podcast not found' })
  findBySlug(@Param('slug') slug: string) {
    return this.podcastsService.findBySlug(slug);
  }

  @Post('internal-api/batch')
  @Internal()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Get multiple podcasts by IDs' })
  @ApiResponse({
    status: 200,
    description: 'Podcasts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        podcasts: {
          type: 'array',
          items: { $ref: '#/components/schemas/PodcastResponseDto' },
        },
      },
    },
  })
  getBatch(@Body() body: { ids: string[] }) {
    return this.podcastsService.getBatch(body.ids);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update podcast' })
  @ApiParam({ name: 'id', description: 'Podcast ID' })
  @ApiResponse({
    status: 200,
    description: 'Podcast updated successfully',
    type: PodcastResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Podcast not found' })
  update(@Param('id') id: string, @Body() updatePodcastDto: UpdatePodcastDto) {
    return this.podcastsService.update(id, updatePodcastDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete podcast' })
  @ApiParam({ name: 'id', description: 'Podcast ID' })
  @ApiResponse({ status: 200, description: 'Podcast deleted successfully' })
  @ApiResponse({ status: 404, description: 'Podcast not found' })
  remove(@Param('id') id: string) {
    return this.podcastsService.remove(id);
  }

  @Post(':podcastId/seasons')
  @ApiOperation({ summary: 'Create new season for podcast' })
  @ApiParam({ name: 'podcastId', description: 'Podcast ID' })
  @ApiResponse({ status: 201, description: 'Season created successfully' })
  @ApiResponse({
    status: 409,
    description: 'Season with this number already exists',
  })
  createSeason(
    @Param('podcastId') podcastId: string,
    @Body() createSeasonDto: CreateSeasonDto,
  ) {
    return this.podcastsService.createSeason(podcastId, createSeasonDto);
  }

  @Get(':podcastId/seasons')
  @ApiOperation({ summary: 'Get all seasons for podcast' })
  @ApiParam({ name: 'podcastId', description: 'Podcast ID' })
  @ApiResponse({
    status: 200,
    description: 'Seasons retrieved successfully',
    type: PaginatedSeasonResponseDto,
  })
  getSeasons(@Param('podcastId') podcastId: string) {
    return this.podcastsService.getSeasons(podcastId);
  }

  @Delete(':podcastId/seasons/:seasonId')
  @ApiOperation({ summary: 'Delete season' })
  @ApiParam({ name: 'podcastId', description: 'Podcast ID' })
  @ApiParam({ name: 'seasonId', description: 'Season ID' })
  @ApiResponse({ status: 200, description: 'Season deleted successfully' })
  @ApiResponse({ status: 404, description: 'Season not found' })
  deleteSeason(
    @Param('podcastId') podcastId: string,
    @Param('seasonId') seasonId: string,
  ) {
    return this.podcastsService.deleteSeason(podcastId, seasonId);
  }
}
