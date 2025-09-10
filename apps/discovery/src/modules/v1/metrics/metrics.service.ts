import { Injectable, Logger } from '@nestjs/common';
import { MetricsRepository } from './metrics.repository';
import { MetricsQueryDto, SearchMetricsDto } from './dto/metrics-query.dto';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  constructor(private readonly metricsRepo: MetricsRepository) {}

  /**
   * Create or update search metrics for a specific date
   */
  async upsertSearchMetrics(data: SearchMetricsDto) {
    try {
      this.logger.debug('Upserting search metrics', data);
      return await this.metricsRepo.upsertSearchMetrics(data);
    } catch (error) {
      this.logger.error('Failed to upsert search metrics', error);
      throw error;
    }
  }

  /**
   * Get search metrics with filters
   */
  async getSearchMetrics(filters: MetricsQueryDto) {
    try {
      this.logger.debug('Fetching search metrics', filters);
      return await this.metricsRepo.getSearchMetrics(filters);
    } catch (error) {
      this.logger.error('Failed to fetch search metrics', error);
      throw error;
    }
  }

  /**
   * Get aggregated search metrics
   */
  async getAggregatedMetrics(filters: MetricsQueryDto) {
    try {
      this.logger.debug('Fetching aggregated metrics', filters);
      return await this.metricsRepo.getAggregatedMetrics(filters);
    } catch (error) {
      this.logger.error('Failed to fetch aggregated metrics', error);
      throw error;
    }
  }

  /**
   * Get daily search metrics for a time period
   */
  async getDailyMetrics(filters: MetricsQueryDto) {
    try {
      this.logger.debug('Fetching daily metrics', filters);
      return await this.metricsRepo.getDailyMetrics(filters);
    } catch (error) {
      this.logger.error('Failed to fetch daily metrics', error);
      throw error;
    }
  }

  /**
   * Get search performance trends
   */
  async getPerformanceTrends(filters: MetricsQueryDto) {
    try {
      this.logger.debug('Fetching performance trends', filters);
      return await this.metricsRepo.getPerformanceTrends(filters);
    } catch (error) {
      this.logger.error('Failed to fetch performance trends', error);
      throw error;
    }
  }

  /**
   * Get language-specific metrics
   */
  async getLanguageMetrics(filters: MetricsQueryDto) {
    try {
      this.logger.debug('Fetching language metrics', filters);
      return await this.metricsRepo.getLanguageMetrics(filters);
    } catch (error) {
      this.logger.error('Failed to fetch language metrics', error);
      throw error;
    }
  }

  /**
   * Get comprehensive metrics dashboard data
   */
  async getMetricsDashboard(filters: MetricsQueryDto) {
    try {
      this.logger.debug('Fetching metrics dashboard', filters);

      const [aggregated, daily, trends, language] = await Promise.all([
        this.getAggregatedMetrics(filters),
        this.getDailyMetrics(filters),
        this.getPerformanceTrends(filters),
        this.getLanguageMetrics(filters),
      ]);

      return {
        aggregated,
        daily,
        trends,
        language,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to fetch metrics dashboard', error);
      throw error;
    }
  }

  /**
   * Calculate and store daily metrics from search analytics
   */
  async calculateDailyMetrics(date?: string, language?: string) {
    try {
      this.logger.debug(`Calculating daily metrics for ${date || 'today'}`, {
        language,
      });

      const targetDate = date ? new Date(date) : new Date();
      targetDate.setHours(0, 0, 0, 0);

      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const whereClause: any = {
        createdAt: {
          gte: targetDate,
          lt: nextDay,
        },
      };

      if (language) {
        whereClause.language = language;
      }

      // Get analytics data for the day
      const analytics = await this.metricsRepo[
        'prisma'
      ].searchAnalytics.findMany({
        where: whereClause,
      });

      if (analytics.length === 0) {
        this.logger.warn(
          `No analytics data found for ${targetDate.toISOString()}`,
        );
        return null;
      }

      // Calculate metrics
      const totalSearches = analytics.length;
      const totalResults = analytics.reduce(
        (sum, a) => sum + a.resultsCount,
        0,
      );
      const avgSearchTime =
        analytics.reduce((sum, a) => sum + (a.searchTime || 0), 0) /
        totalSearches;
      const avgResults = totalResults / totalSearches;

      const metricsData: SearchMetricsDto = {
        date: targetDate.toISOString(),
        totalSearches,
        avgSearchTime: Math.round(avgSearchTime),
        totalResults,
        avgResults: Math.round(avgResults * 100) / 100,
        language: language || 'ar',
      };

      return await this.upsertSearchMetrics(metricsData);
    } catch (error) {
      this.logger.error('Failed to calculate daily metrics', error);
      throw error;
    }
  }
}

