import { Injectable, Logger } from '@nestjs/common';
import { PopularRepository } from './popular.repository';
import { PopularQueryDto, PopularSearchDto, SearchSuggestionDto } from './dto/popular-query.dto';

@Injectable()
export class PopularService {
  private readonly logger = new Logger(PopularService.name);

  constructor(private readonly popularRepo: PopularRepository) {}

  /**
   * Increment search popularity
   */
  async incrementSearchPopularity(data: PopularSearchDto) {
    try {
      this.logger.debug(`Incrementing popularity for search: ${data.query}`);
      return await this.popularRepo.incrementSearchPopularity(data);
    } catch (error) {
      this.logger.error(`Failed to increment search popularity: ${data.query}`, error);
      throw error;
    }
  }

  /**
   * Get most popular searches
   */
  async getMostPopularSearches(filters: PopularQueryDto) {
    try {
      this.logger.debug('Fetching most popular searches', filters);
      return await this.popularRepo.getMostPopularSearches(filters);
    } catch (error) {
      this.logger.error('Failed to fetch most popular searches', error);
      throw error;
    }
  }

  /**
   * Get trending searches (recently popular)
   */
  async getTrendingSearches(filters: PopularQueryDto) {
    try {
      this.logger.debug('Fetching trending searches', filters);
      return await this.popularRepo.getTrendingSearches(filters);
    } catch (error) {
      this.logger.error('Failed to fetch trending searches', error);
      throw error;
    }
  }

  /**
   * Add or update search suggestion
   */
  async addSearchSuggestion(data: SearchSuggestionDto) {
    try {
      this.logger.debug(`Adding search suggestion: ${data.suggestion}`);
      return await this.popularRepo.addSearchSuggestion(data);
    } catch (error) {
      this.logger.error(`Failed to add search suggestion: ${data.suggestion}`, error);
      throw error;
    }
  }

  /**
   * Get search suggestions
   */
  async getSearchSuggestions(filters: PopularQueryDto) {
    try {
      this.logger.debug('Fetching search suggestions', filters);
      return await this.popularRepo.getSearchSuggestions(filters);
    } catch (error) {
      this.logger.error('Failed to fetch search suggestions', error);
      throw error;
    }
  }

  /**
   * Search suggestions by query
   */
  async searchSuggestions(query: string, filters: PopularQueryDto) {
    try {
      this.logger.debug(`Searching suggestions for: ${query}`, filters);
      return await this.popularRepo.searchSuggestions(query, filters);
    } catch (error) {
      this.logger.error(`Failed to search suggestions: ${query}`, error);
      throw error;
    }
  }

  /**
   * Get popular searches by category/type
   */
  async getPopularSearchesByType(type: string, filters: PopularQueryDto) {
    try {
      this.logger.debug(`Fetching popular searches by type: ${type}`, filters);
      return await this.popularRepo.getPopularSearchesByType(type, filters);
    } catch (error) {
      this.logger.error(`Failed to fetch popular searches by type: ${type}`, error);
      throw error;
    }
  }

  /**
   * Get search statistics
   */
  async getSearchStatistics(filters: PopularQueryDto) {
    try {
      this.logger.debug('Fetching search statistics', filters);
      return await this.popularRepo.getSearchStatistics(filters);
    } catch (error) {
      this.logger.error('Failed to fetch search statistics', error);
      throw error;
    }
  }

  /**
   * Get comprehensive popular content data
   */
  async getPopularContent(filters: PopularQueryDto) {
    try {
      this.logger.debug('Fetching popular content', filters);
      
      const [mostPopular, trending, suggestions, statistics] = await Promise.all([
        this.getMostPopularSearches(filters),
        this.getTrendingSearches(filters),
        this.getSearchSuggestions(filters),
        this.getSearchStatistics(filters),
      ]);

      return {
        mostPopularSearches: mostPopular,
        trendingSearches: trending,
        searchSuggestions: suggestions,
        statistics,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to fetch popular content', error);
      throw error;
    }
  }
}
