import { Injectable, Logger } from "@nestjs/common";
import { CacheService } from "../../providers/cache/cache.service";
import { PrismaService } from "../../providers/prisma/prisma.service";

declare global {
  var performanceService: PerformanceService | undefined;
}

export interface PerformanceMetrics {
  timestamp: Date;
  service: string;
  metrics: {
    database: {
      connectionPool: {
        active: number;
        idle: number;
        total: number;
      };
      queryTime: {
        avg: number;
        max: number;
        min: number;
        count: number;
      };
    };
    cache: {
      hits: number;
      misses: number;
      hitRate: number;
      memory: string;
      keys: number;
    };
    memory: {
      used: string;
      free: string;
      total: string;
    };
    uptime: number;
  };
}

@Injectable()
export class PerformanceService {
  private readonly logger = new Logger(PerformanceService.name);
  private queryTimes: number[] = [];
  private cacheHits = 0;
  private cacheMisses = 0;

  constructor(
    private cacheService: CacheService,
    private prismaService: PrismaService
  ) {
    // Set global reference for performance tracking
    global.performanceService = this;
  }

  recordQueryTime(executionTime: number) {
    this.queryTimes.push(executionTime);

    // Keep only last 1000 query times
    if (this.queryTimes.length > 1000) {
      this.queryTimes = this.queryTimes.slice(-1000);
    }
  }

  recordCacheHit() {
    this.cacheHits++;
  }

  recordCacheMiss() {
    this.cacheMisses++;
  }

  async getMetrics(service: string): Promise<PerformanceMetrics> {
    const cacheStats = await this.cacheService.getStats();
    const memoryUsage = process.memoryUsage();

    const queryStats = this.calculateQueryStats();
    const cacheHitRate =
      this.cacheHits + this.cacheMisses > 0
        ? (this.cacheHits / (this.cacheHits + this.cacheMisses)) * 100
        : 0;

    // Get actual database connection pool information
    const dbPoolInfo = await this.getDatabasePoolInfo();

    return {
      timestamp: new Date(),
      service,
      metrics: {
        database: {
          connectionPool: dbPoolInfo,
          queryTime: queryStats,
        },
        cache: {
          hits: this.cacheHits,
          misses: this.cacheMisses,
          hitRate: cacheHitRate,
          memory: cacheStats.memory,
          keys: cacheStats.keys,
        },
        memory: {
          used: this.formatBytes(memoryUsage.heapUsed),
          free: this.formatBytes(memoryUsage.heapTotal - memoryUsage.heapUsed),
          total: this.formatBytes(memoryUsage.heapTotal),
        },
        uptime: process.uptime(),
      },
    };
  }

  async getPerformanceSummary(service: string) {
    const metrics = await this.getMetrics(service);

    return {
      service,
      status: this.getHealthStatus(service),
      summary: {
        avgQueryTime: metrics.metrics.database.queryTime.avg,
        cacheHitRate: metrics.metrics.cache.hitRate,
        memoryUsage: metrics.metrics.memory.used,
        uptime: this.formatUptime(metrics.metrics.uptime),
      },
    };
  }

  /**
   * Health check based on performance metrics
   */
  async getHealthStatus(service: string) {
    const metrics = await this.getMetrics(service);
    const isDbHealthy = await this.prismaService.isHealthy();
    // Check cache health by trying to get stats
    let isCacheHealthy = false;
    try {
      await this.cacheService.getStats();
      isCacheHealthy = true;
    } catch (error) {
      this.logger.warn("Cache health check failed:", error);
      isCacheHealthy = false;
    }

    const isHealthy =
      isDbHealthy &&
      isCacheHealthy &&
      metrics.metrics.database.queryTime.avg < 1000 && // Avg query time < 1s
      metrics.metrics.cache.hitRate > 50 && // Cache hit rate > 50%
      metrics.metrics.uptime > 0; // Service is running

    return {
      healthy: isHealthy,
      service,
      timestamp: metrics.timestamp,
      checks: {
        database: {
          status: isDbHealthy ? "healthy" : "unhealthy",
          message: isDbHealthy
            ? "Database connection is healthy"
            : "Database connection failed",
          pool: metrics.metrics.database.connectionPool,
        },
        cache: {
          status: isCacheHealthy ? "healthy" : "unhealthy",
          message: isCacheHealthy
            ? "Cache is healthy"
            : "Cache connection failed",
        },
      },
      issues: this.identifyIssues(metrics),
    };
  }

  /**
   * Reset performance counters
   */
  resetCounters() {
    this.queryTimes = [];
    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.logger.log("Performance counters reset");
  }

  private calculateQueryStats() {
    if (this.queryTimes.length === 0) {
      return { avg: 0, max: 0, min: 0, count: 0 };
    }

    const avg =
      this.queryTimes.reduce((a, b) => a + b, 0) / this.queryTimes.length;
    const max = Math.max(...this.queryTimes);
    const min = Math.min(...this.queryTimes);
    const count = this.queryTimes.length;

    return { avg: Math.round(avg), max, min, count };
  }

  private identifyIssues(metrics: PerformanceMetrics): string[] {
    const issues: string[] = [];

    if (metrics.metrics.database.queryTime.avg > 1000) {
      issues.push(
        `High average query time: ${metrics.metrics.database.queryTime.avg}ms`
      );
    }

    if (metrics.metrics.cache.hitRate < 50) {
      issues.push(
        `Low cache hit rate: ${metrics.metrics.cache.hitRate.toFixed(2)}%`
      );
    }

    if (metrics.metrics.uptime < 60) {
      issues.push("Service recently started");
    }

    return issues;
  }

  private formatBytes(bytes: number): string {
    const sizes = ["Bytes", "KB", "MB", "GB"];
    if (bytes === 0) return "0 Bytes";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
  }

  private formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  }

  private async getDatabasePoolInfo(): Promise<{
    active: number;
    idle: number;
    total: number;
  }> {
    try {
      // Try to get connection pool stats from PostgreSQL
      const result = await this.prismaService.$queryRaw<
        Array<{
          state: string;
          count: bigint;
        }>
      >`
        SELECT state, count(*) as count
        FROM pg_stat_activity 
        WHERE datname = current_database()
        GROUP BY state
      `;

      const stats = result.reduce(
        (
          acc: { active: number; idle: number; total: number },
          row: { state: string; count: bigint }
        ) => {
          const state = row.state;
          const count = Number(row.count);

          if (state === "active") {
            acc.active = count;
          } else if (state === "idle") {
            acc.idle = count;
          }
          acc.total += count;

          return acc;
        },
        { active: 0, idle: 0, total: 0 }
      );

      return stats;
    } catch (error) {
      this.logger.warn("Failed to get database pool stats:", error);
      // Fallback to basic connection check
      const isHealthy = await this.prismaService.isHealthy();
      return {
        active: isHealthy ? 1 : 0,
        idle: isHealthy ? 0 : 0,
        total: isHealthy ? 1 : 0,
      };
    }
  }
}
