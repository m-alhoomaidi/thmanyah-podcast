import { Injectable, Logger } from "@nestjs/common";
import { RedisClient } from "../../clients/redis.client";
import { LoggerProvider } from "../../modules";

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string;
}

@Injectable()
export class CacheService {
  constructor(
    private readonly redisClient: RedisClient,
    private readonly logger: LoggerProvider
  ) {}

  getClient() {
    return this.redisClient.getClient();
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redisClient.get(key);
      if (!value) {
        // Track cache miss
        if (global.performanceService) {
          global.performanceService.recordCacheMiss();
        }
        return null;
      }

      // Track cache hit
      if (global.performanceService) {
        global.performanceService.recordCacheHit();
      }

      return JSON.parse(value);
    } catch (error) {
      this.logger.error(`Error getting cache key ${key}:`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value);
      await this.redisClient.set(key, serialized, ttl);
      return true;
    } catch (error) {
      this.logger.error(`Error setting cache key ${key}:`, error);
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      await this.redisClient.del(key);
      return true;
    } catch (error) {
      this.logger.error(`Error deleting cache key ${key}:`, error);
      return false;
    }
  }

  async delPattern(pattern: string): Promise<number> {
    try {
      const keys = await this.redisClient.keys(pattern);
      if (keys.length === 0) return 0;

      return await this.redisClient.del(keys);
    } catch (error) {
      this.logger.error(`Error deleting cache pattern ${pattern}:`, error);
      return 0;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      return await this.redisClient.exists(key);
    } catch (error) {
      this.logger.error(`Error checking cache key ${key}:`, error);
      return false;
    }
  }

  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    try {
      // Try to get from cache first
      const cached = await this.get<T>(key);
      if (cached !== null) {
        return cached;
      }

      // If not in cache, execute factory function
      const value = await factory();

      // Cache the result
      await this.set(key, value, ttl);

      return value;
    } catch (error) {
      this.logger.error(`Error in getOrSet for key ${key}:`, error);
      // If caching fails, still return the factory result
      return await factory();
    }
  }

  async invalidatePattern(pattern: string): Promise<number> {
    return this.delPattern(pattern);
  }

  async flushAll(): Promise<string> {
    try {
      return await this.redisClient.flushdb();
    } catch (error) {
      this.logger.error("Failed to flush all cache data", error);
      throw error;
    }
  }

  async getStats(): Promise<{
    memory: string;
    keys: number;
    hits: number;
    misses: number;
  }> {
    try {
      const info = await this.redisClient.info("memory");
      const keys = await this.redisClient.getClient().dbsize();

      // Parse memory info
      const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/);
      const memory = memoryMatch ? memoryMatch[1] : "unknown";

      return {
        memory,
        keys,
        hits: 0, // Would need to implement hit/miss tracking
        misses: 0,
      };
    } catch (error) {
      this.logger.error("Error getting cache stats:", error);
      return {
        memory: "unknown",
        keys: 0,
        hits: 0,
        misses: 0,
      };
    }
  }
}
