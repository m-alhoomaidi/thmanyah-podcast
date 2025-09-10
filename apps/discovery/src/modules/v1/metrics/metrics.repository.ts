import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import { MetricsQueryDto, SearchMetricsDto } from './dto/metrics-query.dto';

@Injectable()
export class MetricsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create or update search metrics for a specific date
   */
  async upsertSearchMetrics(data: SearchMetricsDto) {
    const {
      date,
      totalSearches,
      avgSearchTime,
      totalResults,
      avgResults,
      language,
    } = data;
    const metricsDate = date ? new Date(date) : new Date();

    return this.prisma.searchMetrics.upsert({
      where: {
        date_language: {
          date: metricsDate,
          language: language || 'ar',
        },
      },
      update: {
        totalSearches: Math.max(totalSearches, 0),
        avgSearchTime: avgSearchTime || null,
        totalResults: Math.max(totalResults, 0),
        avgResults: avgResults || null,
      },
      create: {
        date: metricsDate,
        totalSearches: Math.max(totalSearches, 0),
        avgSearchTime: avgSearchTime || null,
        totalResults: Math.max(totalResults, 0),
        avgResults: avgResults || null,
        language: language || 'ar',
      },
    });
  }

  /**
   * Get search metrics with filters
   */
  async getSearchMetrics(filters: MetricsQueryDto) {
    const { language, startDate, endDate, page, limit } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) {
        whereClause.date.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.date.lte = new Date(endDate);
      }
    }

    const [metrics, total] = await Promise.all([
      this.prisma.searchMetrics.findMany({
        where: whereClause,
        orderBy: {
          date: 'desc',
        },
        skip: offset,
        take: limit,
      }),
      this.prisma.searchMetrics.count({ where: whereClause }),
    ]);

    return {
      data: metrics,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get aggregated search metrics
   */
  async getAggregatedMetrics(filters: MetricsQueryDto) {
    const { language, startDate, endDate, days } = filters;

    let whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    // If no date range provided, use days parameter
    if (!startDate && !endDate) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      whereClause.date = {
        gte: cutoffDate,
      };
    } else {
      if (startDate || endDate) {
        whereClause.date = {};
        if (startDate) {
          whereClause.date.gte = new Date(startDate);
        }
        if (endDate) {
          whereClause.date.lte = new Date(endDate);
        }
      }
    }

    const stats = await this.prisma.searchMetrics.aggregate({
      where: whereClause,
      _count: {
        id: true,
      },
      _sum: {
        totalSearches: true,
        totalResults: true,
      },
      _avg: {
        avgSearchTime: true,
        avgResults: true,
      },
    });

    const totalDays = stats._count.id;
    const totalSearches = stats._sum.totalSearches || 0;
    const totalResults = stats._sum.totalResults || 0;
    const avgSearchTime = stats._avg.avgSearchTime || 0;
    const avgResults = stats._avg.avgResults || 0;

    return {
      totalDays,
      totalSearches,
      totalResults,
      avgSearchTime: Math.round(avgSearchTime),
      avgResults: Math.round(avgResults * 100) / 100,
      avgSearchesPerDay:
        totalDays > 0 ? Math.round((totalSearches / totalDays) * 100) / 100 : 0,
    };
  }

  /**
   * Get daily search metrics for a time period
   */
  async getDailyMetrics(filters: MetricsQueryDto) {
    const { language, startDate, endDate, days } = filters;

    let whereClause: any = {};

    if (language) {
      whereClause.language = language;
    }

    // If no date range provided, use days parameter
    if (!startDate && !endDate) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      whereClause.date = {
        gte: cutoffDate,
      };
    } else {
      if (startDate || endDate) {
        whereClause.date = {};
        if (startDate) {
          whereClause.date.gte = new Date(startDate);
        }
        if (endDate) {
          whereClause.date.lte = new Date(endDate);
        }
      }
    }

    return this.prisma.searchMetrics.findMany({
      where: whereClause,
      orderBy: {
        date: 'asc',
      },
    });
  }

  /**
   * Get search performance trends
   */
  async getPerformanceTrends(filters: MetricsQueryDto) {
    const { language, days } = filters;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const whereClause: any = {
      date: {
        gte: cutoffDate,
      },
    };

    if (language) {
      whereClause.language = language;
    }

    // Get daily metrics and calculate trends
    const dailyMetrics = await this.prisma.searchMetrics.findMany({
      where: whereClause,
      orderBy: {
        date: 'asc',
      },
    });

    if (dailyMetrics.length < 2) {
      return {
        trends: dailyMetrics,
        performance: {
          searchGrowth: 0,
          timeImprovement: 0,
          resultsImprovement: 0,
        },
      };
    }

    // Calculate trends
    const firstDay = dailyMetrics[0];
    const lastDay = dailyMetrics[dailyMetrics.length - 1];

    const searchGrowth =
      firstDay.totalSearches > 0
        ? Math.round(
            ((lastDay.totalSearches - firstDay.totalSearches) /
              firstDay.totalSearches) *
              100 *
              100,
          ) / 100
        : 0;

    const timeImprovement =
      firstDay.avgSearchTime && lastDay.avgSearchTime
        ? Math.round(
            ((firstDay.avgSearchTime - lastDay.avgSearchTime) /
              firstDay.avgSearchTime) *
              100 *
              100,
          ) / 100
        : 0;

    const resultsImprovement =
      firstDay.avgResults && lastDay.avgResults
        ? Math.round(
            ((lastDay.avgResults - firstDay.avgResults) / firstDay.avgResults) *
              100 *
              100,
          ) / 100
        : 0;

    return {
      trends: dailyMetrics,
      performance: {
        searchGrowth,
        timeImprovement,
        resultsImprovement,
      },
    };
  }

  /**
   * Get language-specific metrics
   */
  async getLanguageMetrics(filters: MetricsQueryDto) {
    const { startDate, endDate, days } = filters;

    let whereClause: any = {};

    // If no date range provided, use days parameter
    if (!startDate && !endDate) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      whereClause.date = {
        gte: cutoffDate,
      };
    } else {
      if (startDate || endDate) {
        whereClause.date = {};
        if (startDate) {
          whereClause.date.gte = new Date(startDate);
        }
        if (endDate) {
          whereClause.date.lte = new Date(endDate);
        }
      }
    }

    // Group by language
    const languageMetrics = await this.prisma.$queryRaw`
      SELECT 
        language,
        COUNT(*) as days_count,
        SUM(total_searches) as total_searches,
        SUM(total_results) as total_results,
        AVG(avg_search_time) as avg_search_time,
        AVG(avg_results) as avg_results
      FROM search_metrics 
      WHERE ${whereClause.date ? `date >= ${whereClause.date.gte}` : '1=1'}
        ${whereClause.date && whereClause.date.lte ? `AND date <= ${whereClause.date.lte}` : ''}
      GROUP BY language
      ORDER BY total_searches DESC
    `;

    return languageMetrics;
  }
}

