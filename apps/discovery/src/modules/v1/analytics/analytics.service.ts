import { Injectable, Logger } from '@nestjs/common';
import { AnalyticsRepository } from './analytics.repository';
import { AnalyticsQueryDto, SearchAnalyticsDto } from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly analyticsRepo: AnalyticsRepository) {}

  /**
   * Track a search query for analytics
   */
  async trackSearch(data: SearchAnalyticsDto) {
    try {
      this.logger.debug(`Tracking search: ${data.query}`);
      return await this.analyticsRepo.trackSearch(data);
    } catch (error) {
      this.logger.error(`Failed to track search: ${data.query}`, error);
      throw error;
    }
  }

  /**
   * Track a click on a search result
   */
  async trackClick(analyticsId: string, clickedResult: string) {
    try {
      this.logger.debug(`Tracking click for analytics: ${analyticsId}`);
      return await this.analyticsRepo.trackClick(analyticsId, clickedResult);
    } catch (error) {
      this.logger.error(`Failed to track click: ${analyticsId}`, error);
      throw error;
    }
  }

  /**
   * Get search analytics with filters
   */
  async getSearchAnalytics(filters: AnalyticsQueryDto) {
    try {
      this.logger.debug('Fetching search analytics', filters);
      return await this.analyticsRepo.getSearchAnalytics(filters);
    } catch (error) {
      this.logger.error('Failed to fetch search analytics', error);
      throw error;
    }
  }

  /**
   * Get search query statistics
   */
  async getSearchStats(filters: AnalyticsQueryDto) {
    try {
      this.logger.debug('Fetching search statistics', filters);
      return await this.analyticsRepo.getSearchQueryStats(filters);
    } catch (error) {
      this.logger.error('Failed to fetch search statistics', error);
      throw error;
    }
  }

  /**
   * Get most searched queries
   */
  async getMostSearchedQueries(filters: AnalyticsQueryDto) {
    try {
      this.logger.debug('Fetching most searched queries', filters);
      return await this.analyticsRepo.getMostSearchedQueries(filters);
    } catch (error) {
      this.logger.error('Failed to fetch most searched queries', error);
      throw error;
    }
  }

  /**
   * Get search trends over time
   */
  async getSearchTrends(filters: AnalyticsQueryDto) {
    try {
      this.logger.debug('Fetching search trends', filters);
      return await this.analyticsRepo.getSearchTrends(filters);
    } catch (error) {
      this.logger.error('Failed to fetch search trends', error);
      throw error;
    }
  }

  /**
   * Get comprehensive analytics dashboard data
   */
  async getDashboardData(filters: AnalyticsQueryDto) {
    try {
      this.logger.debug('Fetching dashboard data', filters);
      
      const [stats, mostSearched, trends] = await Promise.all([
        this.getSearchStats(filters),
        this.getMostSearchedQueries({ ...filters, limit: 10 }),
        this.getSearchTrends(filters),
      ]);

      return {
        stats,
        mostSearchedQueries: mostSearched,
        trends,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to fetch dashboard data', error);
      throw error;
    }
  }
}
