import {
  Controller,
  Get,
  Post,
  Body,
  Query,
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
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { AnalyticsQueryDto, SearchAnalyticsDto } from './dto/analytics-query.dto';

@ApiTags('Analytics')
@Controller('analytics')
@UseInterceptors(ClassSerializerInterceptor)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('track')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Track a search query for analytics' })
  @ApiBody({ type: SearchAnalyticsDto })
  @ApiResponse({
    status: 201,
    description: 'Search tracked successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async trackSearch(@Body() data: SearchAnalyticsDto) {
    return this.analyticsService.trackSearch(data);
  }

  @Post('track/:analyticsId/click')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Track a click on a search result' })
  @ApiResponse({
    status: 200,
    description: 'Click tracked successfully',
  })
  async trackClick(
    @Body('analyticsId') analyticsId: string,
    @Body('clickedResult') clickedResult: string,
  ) {
    return this.analyticsService.trackClick(analyticsId, clickedResult);
  }

  @Get('searches')
  @ApiOperation({ summary: 'Get search analytics with filters' })
  @ApiResponse({
    status: 200,
    description: 'Search analytics retrieved successfully',
  })
  async getSearchAnalytics(@Query() filters: AnalyticsQueryDto) {
    return this.analyticsService.getSearchAnalytics(filters);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get search query statistics' })
  @ApiResponse({
    status: 200,
    description: 'Search statistics retrieved successfully',
  })
  async getSearchStats(@Query() filters: AnalyticsQueryDto) {
    return this.analyticsService.getSearchStats(filters);
  }

  @Get('most-searched')
  @ApiOperation({ summary: 'Get most searched queries' })
  @ApiResponse({
    status: 200,
    description: 'Most searched queries retrieved successfully',
  })
  async getMostSearchedQueries(@Query() filters: AnalyticsQueryDto) {
    return this.analyticsService.getMostSearchedQueries(filters);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get search trends over time' })
  @ApiResponse({
    status: 200,
    description: 'Search trends retrieved successfully',
  })
  async getSearchTrends(@Query() filters: AnalyticsQueryDto) {
    return this.analyticsService.getSearchTrends(filters);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get comprehensive analytics dashboard data' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard data retrieved successfully',
  })
  async getDashboardData(@Query() filters: AnalyticsQueryDto) {
    return this.analyticsService.getDashboardData(filters);
  }
}
