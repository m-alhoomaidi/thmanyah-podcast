import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { PopularService } from './popular.service';
import {
  PopularQueryDto,
  PopularSearchDto,
  SearchSuggestionDto,
} from './dto/popular-query.dto';

@ApiTags('Popular')
@Controller('popular')
@UseInterceptors(ClassSerializerInterceptor)
export class PopularController {
  constructor(private readonly popularService: PopularService) {}

  @Post('increment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Increment search popularity' })
  @ApiBody({ type: PopularSearchDto })
  @ApiResponse({
    status: 200,
    description: 'Search popularity incremented successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async incrementSearchPopularity(@Body() data: PopularSearchDto) {
    return this.popularService.incrementSearchPopularity(data);
  }

  @Get('searches')
  @ApiOperation({ summary: 'Get most popular searches' })
  @ApiResponse({
    status: 200,
    description: 'Most popular searches retrieved successfully',
  })
  async getMostPopularSearches(@Query() filters: PopularQueryDto) {
    return this.popularService.getMostPopularSearches(filters);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending searches (recently popular)' })
  @ApiResponse({
    status: 200,
    description: 'Trending searches retrieved successfully',
  })
  async getTrendingSearches(@Query() filters: PopularQueryDto) {
    return this.popularService.getTrendingSearches(filters);
  }

  @Post('suggestions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add or update search suggestion' })
  @ApiBody({ type: SearchSuggestionDto })
  @ApiResponse({
    status: 201,
    description: 'Search suggestion added successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async addSearchSuggestion(@Body() data: SearchSuggestionDto) {
    return this.popularService.addSearchSuggestion(data);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get search suggestions' })
  @ApiResponse({
    status: 200,
    description: 'Search suggestions retrieved successfully',
  })
  async getSearchSuggestions(@Query() filters: PopularQueryDto) {
    return this.popularService.getSearchSuggestions(filters);
  }

  @Get('suggestions/search')
  @ApiOperation({ summary: 'Search suggestions by query' })
  @ApiQuery({ name: 'q', description: 'Search query for suggestions' })
  @ApiResponse({
    status: 200,
    description: 'Search suggestions retrieved successfully',
  })
  async searchSuggestions(
    @Query('q') query: string,
    @Query() filters: PopularQueryDto,
  ) {
    return this.popularService.searchSuggestions(query, filters);
  }

  @Get('searches/:type')
  @ApiOperation({ summary: 'Get popular searches by category/type' })
  @ApiParam({ name: 'type', description: 'Category or type of searches' })
  @ApiResponse({
    status: 200,
    description: 'Popular searches by type retrieved successfully',
  })
  async getPopularSearchesByType(
    @Param('type') type: string,
    @Query() filters: PopularQueryDto,
  ) {
    return this.popularService.getPopularSearchesByType(type, filters);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get search statistics' })
  @ApiResponse({
    status: 200,
    description: 'Search statistics retrieved successfully',
  })
  async getSearchStatistics(@Query() filters: PopularQueryDto) {
    return this.popularService.getSearchStatistics(filters);
  }

  @Get('content')
  @ApiOperation({ summary: 'Get comprehensive popular content data' })
  @ApiResponse({
    status: 200,
    description: 'Popular content data retrieved successfully',
  })
  async getPopularContent(@Query() filters: PopularQueryDto) {
    return this.popularService.getPopularContent(filters);
  }
}

