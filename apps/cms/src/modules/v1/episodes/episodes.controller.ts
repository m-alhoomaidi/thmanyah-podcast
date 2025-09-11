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
import { EpisodesService } from './episodes.service';
import {
  CreateEpisodeDto,
  UpdateEpisodeDto,
  CreateTagDto,
  EpisodeResponseDto,
  PaginatedEpisodeResponseDto,
  BatchEpisodeResponseDto,
  TagResponseDto,
  PaginatedTagResponseDto,
  PublishStatus,
} from './dto/episode.dto';
import { ConditionalAuthGuard } from '../auth/guards/conditional-auth.guard';
import { Internal } from '../auth/decorators/internal.decorator';

@ApiTags('Episodes')
@Controller('v1/episodes')
@UseGuards(ConditionalAuthGuard)
@ApiBearerAuth('bearer')
export class EpisodesController {
  constructor(private readonly episodesService: EpisodesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new episode' })
  @ApiResponse({
    status: 201,
    description: 'Episode created successfully',
    type: EpisodeResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Episode with this slug already exists',
  })
  create(@Body() createEpisodeDto: CreateEpisodeDto) {
    return this.episodesService.create(createEpisodeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all episodes with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: PublishStatus,
    example: 'PUBLISHED',
  })
  @ApiQuery({ name: 'podcastId', required: false, type: String })
  @ApiQuery({ name: 'seasonId', required: false, type: String })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    example: 'تكنولوجيا',
  })
  @ApiResponse({
    status: 200,
    description: 'Episodes retrieved successfully',
    type: PaginatedEpisodeResponseDto,
  })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('status') status?: PublishStatus,
    @Query('podcastId') podcastId?: string,
    @Query('seasonId') seasonId?: string,
    @Query('search') search?: string,
  ) {
    return this.episodesService.findAll(
      page,
      limit,
      status,
      podcastId,
      seasonId,
      search,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get episode by ID' })
  @ApiParam({ name: 'id', description: 'Episode ID' })
  @ApiResponse({
    status: 200,
    description: 'Episode found',
    type: EpisodeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Episode not found' })
  findOne(@Param('id') id: string) {
    return this.episodesService.findOne(id);
  }

  @Get('internal-api/:id')
  @Internal()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Get episode by ID' })
  @ApiParam({ name: 'id', description: 'Episode ID' })
  @ApiResponse({
    status: 200,
    description: 'Episode found',
    type: EpisodeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Episode not found' })
  findOneForInternal(@Param('id') id: string) {
    return this.episodesService.findOne(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get episode by slug' })
  @ApiParam({ name: 'slug', description: 'Episode slug' })
  @ApiResponse({
    status: 200,
    description: 'Episode found',
    type: EpisodeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Episode not found' })
  findBySlug(@Param('slug') slug: string) {
    return this.episodesService.findBySlug(slug);
  }

  @Post('internal-api/batch')
  @Internal()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Get multiple episodes by IDs' })
  @ApiResponse({
    status: 200,
    description: 'Episodes retrieved successfully',
    type: BatchEpisodeResponseDto,
  })
  getBatch(@Body() body: { ids: string[] }) {
    return this.episodesService.getBatch(body.ids);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update episode' })
  @ApiParam({ name: 'id', description: 'Episode ID' })
  @ApiResponse({
    status: 200,
    description: 'Episode updated successfully',
    type: EpisodeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Episode not found' })
  update(@Param('id') id: string, @Body() updateEpisodeDto: UpdateEpisodeDto) {
    return this.episodesService.update(id, updateEpisodeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete episode' })
  @ApiParam({ name: 'id', description: 'Episode ID' })
  @ApiResponse({ status: 200, description: 'Episode deleted successfully' })
  @ApiResponse({ status: 404, description: 'Episode not found' })
  remove(@Param('id') id: string) {
    return this.episodesService.remove(id);
  }
}

@ApiTags('Tags')
@Controller('tags')
@UseGuards(ConditionalAuthGuard)
@ApiBearerAuth('bearer')
export class TagsController {
  constructor(private readonly episodesService: EpisodesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new tag' })
  @ApiResponse({
    status: 201,
    description: 'Tag created successfully',
    type: TagResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Tag with this name already exists',
  })
  createTag(@Body() createTagDto: CreateTagDto) {
    return this.episodesService.createTag(createTagDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tags with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    example: 'تكنولوجيا',
  })
  @ApiResponse({
    status: 200,
    description: 'Tags retrieved successfully',
    type: PaginatedTagResponseDto,
  })
  findAllTags(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.episodesService.findAllTags(page, limit, search);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update tag' })
  @ApiParam({ name: 'id', description: 'Tag ID' })
  @ApiResponse({
    status: 200,
    description: 'Tag updated successfully',
    type: TagResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Tag not found' })
  @ApiResponse({
    status: 409,
    description: 'Tag with this name already exists',
  })
  updateTag(
    @Param('id') id: string,
    @Body() updateTagDto: Partial<CreateTagDto>,
  ) {
    return this.episodesService.updateTag(id, updateTagDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete tag' })
  @ApiParam({ name: 'id', description: 'Tag ID' })
  @ApiResponse({ status: 200, description: 'Tag deleted successfully' })
  @ApiResponse({ status: 404, description: 'Tag not found' })
  deleteTag(@Param('id') id: string) {
    return this.episodesService.deleteTag(id);
  }
}

