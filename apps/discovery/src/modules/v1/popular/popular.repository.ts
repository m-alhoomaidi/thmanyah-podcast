import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import { PopularQueryDto, PopularSearchDto, SearchSuggestionDto } from './dto/popular-query.dto';

@Injectable()
export class PopularRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Increment search popularity
   */
  async incrementSearchPopularity(data: PopularSearchDto) {
    const { query, language } = data;

    return this.prisma.popularSearch.upsert({
      where: {
        query,
      },
      update: {
        searchCount: {
          increment: 1,
        },
        lastSearched: new Date(),
        language: language || 'ar',
      },
      create: {
        query,
        language: language || 'ar',
        searchCount: 1,
        lastSearched: new Date(),
      },
    });
  }

  /**
   * Get most popular searches
   */
  async getMostPopularSearches(filters: PopularQueryDto) {
    const { language, limit, days } = filters;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const whereClause: any = {
      lastSearched: {
        gte: cutoffDate,
      },
    };

    if (language) {
      whereClause.language = language;
    }

    return this.prisma.popularSearch.findMany({
      where: whereClause,
      orderBy: [
        { searchCount: 'desc' },
        { lastSearched: 'desc' },
      ],
      take: limit,
    });
  }

  /**
   * Get trending searches (recently popular)
   */
  async getTrendingSearches(filters: PopularQueryDto) {
    const { language, limit, days } = filters;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const whereClause: any = {
      lastSearched: {
        gte: cutoffDate,
      },
      searchCount: {
        gte: 2, // At least 2 searches to be considered trending
      },
    };

    if (language) {
      whereClause.language = language;
    }

    return this.prisma.popularSearch.findMany({
      where: whereClause,
      orderBy: [
        { lastSearched: 'desc' },
        { searchCount: 'desc' },
      ],
      take: limit,
    });
  }

  /**
   * Add or update search suggestion
   */
  async addSearchSuggestion(data: SearchSuggestionDto) {
    const { suggestion, language, type, entityId } = data;

    return this.prisma.searchSuggestion.upsert({
      where: {
        suggestion_language: {
          suggestion,
          language: language || 'ar',
        },
      },
      update: {
        popularity: {
          increment: 1,
        },
        isActive: true,
        type: type || 'query',
        entityId: entityId || null,
      },
      create: {
        suggestion,
        language: language || 'ar',
        type: type || 'query',
        entityId: entityId || null,
        popularity: 1,
        isActive: true,
      },
    });
  }

  /**
   * Get search suggestions
   */
  async getSearchSuggestions(filters: PopularQueryDto) {
    const { language, limit } = filters;

    const whereClause: any = {
      isActive: true,
    };

    if (language) {
      whereClause.language = language;
    }

    return this.prisma.searchSuggestion.findMany({
      where: whereClause,
      orderBy: [
        { popularity: 'desc' },
        { suggestion: 'asc' },
      ],
      take: limit,
    });
  }

  /**
   * Search suggestions by query
   */
  async searchSuggestions(query: string, filters: PopularQueryDto) {
    const { language, limit } = filters;

    const whereClause: any = {
      isActive: true,
      suggestion: {
        contains: query,
        mode: 'insensitive',
      },
    };

    if (language) {
      whereClause.language = language;
    }

    return this.prisma.searchSuggestion.findMany({
      where: whereClause,
      orderBy: [
        { popularity: 'desc' },
        { suggestion: 'asc' },
      ],
      take: limit,
    });
  }

  /**
   * Get popular searches by category/type
   */
  async getPopularSearchesByType(type: string, filters: PopularQueryDto) {
    const { language, limit, days } = filters;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const whereClause: any = {
      lastSearched: {
        gte: cutoffDate,
      },
    };

    if (language) {
      whereClause.language = language;
    }

    // This would need to be implemented based on how you categorize searches
    // For now, we'll return all popular searches
    return this.prisma.popularSearch.findMany({
      where: whereClause,
      orderBy: [
        { searchCount: 'desc' },
        { lastSearched: 'desc' },
      ],
      take: limit,
    });
  }

  /**
   * Get search statistics
   */
  async getSearchStatistics(filters: PopularQueryDto) {
    const { language, days } = filters;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const whereClause: any = {
      lastSearched: {
        gte: cutoffDate,
      },
    };

    if (language) {
      whereClause.language = language;
    }

    const stats = await this.prisma.popularSearch.aggregate({
      where: whereClause,
      _count: {
        id: true,
      },
      _sum: {
        searchCount: true,
      },
      _avg: {
        searchCount: true,
      },
    });

    const totalQueries = stats._count.id;
    const totalSearches = stats._sum.searchCount || 0;
    const avgSearchesPerQuery = stats._avg.searchCount || 0;

    return {
      totalQueries,
      totalSearches,
      avgSearchesPerQuery: Math.round(avgSearchesPerQuery * 100) / 100,
      period: `${days} days`,
    };
  }
}
