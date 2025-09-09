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
} from '@nestjs/swagger';
import { EpisodesService } from './episodes.service';
import {
  CreateEpisodeDto,
  UpdateEpisodeDto,
  CreatePersonDto,
  CreateTagDto,
  EpisodeResponseDto,
  PublishStatus,
} from './dto/episode.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Episodes')
@Controller('episodes')
@UseGuards(JwtAuthGuard)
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
  @ApiResponse({ status: 200, description: 'Episodes retrieved successfully' })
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

@ApiTags('People')
@Controller('people')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('bearer')
export class PeopleController {
  constructor(private readonly episodesService: EpisodesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new person' })
  @ApiResponse({ status: 201, description: 'Person created successfully' })
  createPerson(@Body() createPersonDto: CreatePersonDto) {
    return this.episodesService.createPerson(createPersonDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all people with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'أحمد' })
  @ApiResponse({ status: 200, description: 'People retrieved successfully' })
  findAllPeople(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.episodesService.findAllPeople(page, limit, search);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update person' })
  @ApiParam({ name: 'id', description: 'Person ID' })
  @ApiResponse({ status: 200, description: 'Person updated successfully' })
  @ApiResponse({ status: 404, description: 'Person not found' })
  updatePerson(
    @Param('id') id: string,
    @Body() updatePersonDto: Partial<CreatePersonDto>,
  ) {
    return this.episodesService.updatePerson(id, updatePersonDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete person' })
  @ApiParam({ name: 'id', description: 'Person ID' })
  @ApiResponse({ status: 200, description: 'Person deleted successfully' })
  @ApiResponse({ status: 404, description: 'Person not found' })
  deletePerson(@Param('id') id: string) {
    return this.episodesService.deletePerson(id);
  }
}

@ApiTags('Tags')
@Controller('tags')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('bearer')
export class TagsController {
  constructor(private readonly episodesService: EpisodesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new tag' })
  @ApiResponse({ status: 201, description: 'Tag created successfully' })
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
  @ApiResponse({ status: 200, description: 'Tags retrieved successfully' })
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
  @ApiResponse({ status: 200, description: 'Tag updated successfully' })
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

