import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import {
  AnalyticsQueryDto,
  SearchAnalyticsDto,
} from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Track a search query for analytics
   */
  async trackSearch(data: SearchAnalyticsDto) {
    const {
      query,
      language,
      resultsCount,
      searchTime,
      userId,
      ipAddress,
      userAgent,
    } = data;

    // First, try to find or create the search query
    const searchQuery = await this.prisma.searchQuery.upsert({
      where: {
        query_language: {
          query,
          language: language ?? 'ar',
        },
      },
      update: {
        resultsCount: Math.max(resultsCount, 0),
        searchTime: searchTime || undefined,
        updatedAt: new Date(),
      },
      create: {
        query,
        language: language ?? 'ar',
        resultsCount: Math.max(resultsCount, 0),
        searchTime: searchTime ?? null,
        userId: userId ?? null,
        ipAddress: ipAddress ?? null,
        userAgent: userAgent ?? null,
      },
    });

    // Create analytics record
    return this.prisma.searchAnalytics.create({
      data: {
        searchQueryId: searchQuery.id,
        query,
        language: language ?? 'ar',
        resultsCount: Math.max(resultsCount, 0),
        searchTime: searchTime ?? null,
        userId: userId ?? null,
        ipAddress: ipAddress ?? null,
        userAgent: userAgent ?? null,
      },
    });
  }

  /**
   * Track a click on a search result
   */
  async trackClick(analyticsId: string, clickedResult: string) {
    return this.prisma.searchAnalytics.update({
      where: { id: analyticsId },
      data: {
        clickedResult,
        clickedAt: new Date(),
      },
    });
  }

  /**
   * Get search analytics with filters
   */
  async getSearchAnalytics(filters: AnalyticsQueryDto) {
    const { language, startDate, endDate, page, limit } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.createdAt.lte = new Date(endDate);
      }
    }

    const [analytics, total] = await Promise.all([
      this.prisma.searchAnalytics.findMany({
        where: whereClause,
        include: {
          searchQuery: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: offset,
        take: limit,
      }),
      this.prisma.searchAnalytics.count({ where: whereClause }),
    ]);

    return {
      data: analytics,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get search query statistics
   */
  async getSearchQueryStats(filters: AnalyticsQueryDto) {
    const { language, startDate, endDate } = filters;

    const whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.createdAt.lte = new Date(endDate);
      }
    }

    const stats = await this.prisma.searchAnalytics.aggregate({
      where: whereClause,
      _count: {
        id: true,
      },
      _avg: {
        resultsCount: true,
        searchTime: true,
      },
      _sum: {
        resultsCount: true,
      },
    });

    const totalSearches = stats._count.id;
    const avgResults = stats._avg.resultsCount || 0;
    const avgSearchTime = stats._avg.searchTime || 0;
    const totalResults = stats._sum.resultsCount || 0;

    return {
      totalSearches,
      avgResults: Math.round(avgResults * 100) / 100,
      avgSearchTime: Math.round(avgSearchTime),
      totalResults,
    };
  }

  /**
   * Get most searched queries
   */
  async getMostSearchedQueries(filters: AnalyticsQueryDto) {
    const { language, startDate, endDate, limit } = filters;

    const whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.createdAt.lte = new Date(endDate);
      }
    }

    return this.prisma.searchQuery.findMany({
      where: whereClause,
      orderBy: {
        resultsCount: 'desc',
      },
      take: limit,
    });
  }

  /**
   * Get search trends over time
   */
  async getSearchTrends(filters: AnalyticsQueryDto) {
    const { language, startDate, endDate } = filters;

    const whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.createdAt.lte = new Date(endDate);
      }
    }

    // Group by date and get daily counts
    const trends = await this.prisma.$queryRaw`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as searches,
        AVG(results_count) as avg_results,
        AVG(search_time) as avg_search_time
      FROM search_analytics 
      WHERE ${whereClause.language ? `language = ${language}` : '1=1'}
        ${startDate ? `AND created_at >= ${new Date(startDate)}` : ''}
        ${endDate ? `AND created_at <= ${new Date(endDate)}` : ''}
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
    `;

    return trends;
  }
}
