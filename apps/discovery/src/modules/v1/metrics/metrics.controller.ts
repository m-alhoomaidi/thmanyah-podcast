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
import { MetricsService } from './metrics.service';
import { MetricsQueryDto, SearchMetricsDto } from './dto/metrics-query.dto';

@ApiTags('Metrics')
@Controller('metrics')
@UseInterceptors(ClassSerializerInterceptor)
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post('upsert')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Create or update search metrics for a specific date',
  })
  @ApiBody({ type: SearchMetricsDto })
  @ApiResponse({
    status: 200,
    description: 'Search metrics upserted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async upsertSearchMetrics(@Body() data: SearchMetricsDto) {
    return this.metricsService.upsertSearchMetrics(data);
  }

  @Get('search')
  @ApiOperation({ summary: 'Get search metrics with filters' })
  @ApiResponse({
    status: 200,
    description: 'Search metrics retrieved successfully',
  })
  async getSearchMetrics(@Query() filters: MetricsQueryDto) {
    return this.metricsService.getSearchMetrics(filters);
  }

  @Get('aggregated')
  @ApiOperation({ summary: 'Get aggregated search metrics' })
  @ApiResponse({
    status: 200,
    description: 'Aggregated metrics retrieved successfully',
  })
  async getAggregatedMetrics(@Query() filters: MetricsQueryDto) {
    return this.metricsService.getAggregatedMetrics(filters);
  }

  @Get('daily')
  @ApiOperation({ summary: 'Get daily search metrics for a time period' })
  @ApiResponse({
    status: 200,
    description: 'Daily metrics retrieved successfully',
  })
  async getDailyMetrics(@Query() filters: MetricsQueryDto) {
    return this.metricsService.getDailyMetrics(filters);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get search performance trends' })
  @ApiResponse({
    status: 200,
    description: 'Performance trends retrieved successfully',
  })
  async getPerformanceTrends(@Query() filters: MetricsQueryDto) {
    return this.metricsService.getPerformanceTrends(filters);
  }

  @Get('language')
  @ApiOperation({ summary: 'Get language-specific metrics' })
  @ApiResponse({
    status: 200,
    description: 'Language metrics retrieved successfully',
  })
  async getLanguageMetrics(@Query() filters: MetricsQueryDto) {
    return this.metricsService.getLanguageMetrics(filters);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get comprehensive metrics dashboard data' })
  @ApiResponse({
    status: 200,
    description: 'Metrics dashboard data retrieved successfully',
  })
  async getMetricsDashboard(@Query() filters: MetricsQueryDto) {
    return this.metricsService.getMetricsDashboard(filters);
  }

  @Post('calculate-daily')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calculate and store daily metrics from search analytics',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    description: 'Date to calculate metrics for (ISO string)',
  })
  @ApiQuery({
    name: 'language',
    required: false,
    description: 'Language filter',
  })
  @ApiResponse({
    status: 200,
    description: 'Daily metrics calculated successfully',
  })
  async calculateDailyMetrics(
    @Query('date') date?: string,
    @Query('language') language?: string,
  ) {
    return this.metricsService.calculateDailyMetrics(date, language);
  }
}

