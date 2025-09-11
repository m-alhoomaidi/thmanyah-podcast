import { Controller, Get, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PerformanceService, CacheService } from '@thmanya/backend-core';

@ApiTags('Performance')
@Controller('performance')
export class PerformanceController {
  constructor(
    private performanceService: PerformanceService,
    private cacheService: CacheService,
  ) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get performance metrics' })
  @ApiResponse({
    status: 200,
    description: 'Performance metrics retrieved successfully',
  })
  async getMetrics() {
    return this.performanceService.getMetrics('cms');
  }

  @Post('cache/flush')
  @ApiOperation({ summary: 'Flush all Redis cache data' })
  @ApiResponse({
    status: 200,
    description: 'Redis cache flushed successfully',
  })
  async flushCache() {
    await this.cacheService.flushAll();
    return { message: 'Redis cache flushed successfully' };
  }
}
