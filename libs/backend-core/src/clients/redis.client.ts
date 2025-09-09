import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import Redis, { RedisOptions } from "ioredis";
import { RedisConfig } from "../interfaces";

@Injectable()
export class RedisClient implements OnModuleDestroy {
  private readonly logger = new Logger(RedisClient.name);
  private redis: Redis;

  constructor(private readonly config: RedisConfig) {
    const redisOptions: RedisOptions = {
      host: this.config.host,
      port: this.config.port,
      password: this.config.password,
      db: this.config.db || 0,
      keyPrefix: this.config.keyPrefix,
      maxRetriesPerRequest: this.config.maxRetriesPerRequest || 3,
      lazyConnect: this.config.lazyConnect !== false,
      connectTimeout: this.config.connectTimeout || 10000,
      commandTimeout: this.config.commandTimeout || 5000,
    };

    this.redis = new Redis(redisOptions);
    this.setupEventHandlers();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private setupEventHandlers(): void {
    this.redis.on("connect", () => {
      this.logger.log("Redis client connected");
    });

    this.redis.on("ready", () => {
      this.logger.log("Redis client ready");
    });

    this.redis.on("error", (error) => {
      this.logger.error("Redis client error", error);
    });

    this.redis.on("close", () => {
      this.logger.log("Redis client connection closed");
    });

    this.redis.on("reconnecting", () => {
      this.logger.log("Redis client reconnecting");
    });
  }

  /**
   * Connect to Redis
   */
  async connect(): Promise<void> {
    try {
      await this.redis.connect();
      this.logger.log("Redis client connected successfully");
    } catch (error) {
      this.logger.error("Failed to connect to Redis", error);
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    try {
      await this.redis.disconnect();
      this.logger.log("Redis client disconnected successfully");
    } catch (error) {
      this.logger.error("Failed to disconnect from Redis", error);
      throw error;
    }
  }

  /**
   * Get Redis client instance
   */
  getClient(): Redis {
    return this.redis;
  }

  // String operations
  async set(
    key: string,
    value: string | number | Buffer,
    ttlSeconds?: number
  ): Promise<void> {
    try {
      if (ttlSeconds) {
        await this.redis.setex(key, ttlSeconds, value);
      } else {
        await this.redis.set(key, value);
      }
    } catch (error) {
      this.logger.error(`Failed to set key: ${key}`, error);
      throw error;
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.redis.get(key);
    } catch (error) {
      this.logger.error(`Failed to get key: ${key}`, error);
      throw error;
    }
  }

  async del(key: string | string[]): Promise<number> {
    try {
      if (Array.isArray(key)) {
        return await this.redis.del(...key);
      } else {
        return await this.redis.del(key);
      }
    } catch (error) {
      this.logger.error(`Failed to delete key(s): ${key}`, error);
      throw error;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error(`Failed to check existence of key: ${key}`, error);
      throw error;
    }
  }

  async expire(key: string, seconds: number): Promise<boolean> {
    try {
      const result = await this.redis.expire(key, seconds);
      return result === 1;
    } catch (error) {
      this.logger.error(`Failed to set expiry for key: ${key}`, error);
      throw error;
    }
  }

  async ttl(key: string): Promise<number> {
    try {
      return await this.redis.ttl(key);
    } catch (error) {
      this.logger.error(`Failed to get TTL for key: ${key}`, error);
      throw error;
    }
  }

  // Hash operations
  async hset(
    key: string,
    field: string,
    value: string | number
  ): Promise<void> {
    try {
      await this.redis.hset(key, field, value);
    } catch (error) {
      this.logger.error(`Failed to set hash field: ${key}.${field}`, error);
      throw error;
    }
  }

  async hget(key: string, field: string): Promise<string | null> {
    try {
      return await this.redis.hget(key, field);
    } catch (error) {
      this.logger.error(`Failed to get hash field: ${key}.${field}`, error);
      throw error;
    }
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    try {
      return await this.redis.hgetall(key);
    } catch (error) {
      this.logger.error(`Failed to get all hash fields: ${key}`, error);
      throw error;
    }
  }

  async hdel(key: string, field: string | string[]): Promise<number> {
    try {
      if (Array.isArray(field)) {
        return await this.redis.hdel(key, ...field);
      } else {
        return await this.redis.hdel(key, field);
      }
    } catch (error) {
      this.logger.error(`Failed to delete hash field(s): ${key}`, error);
      throw error;
    }
  }

  async hexists(key: string, field: string): Promise<boolean> {
    try {
      const result = await this.redis.hexists(key, field);
      return result === 1;
    } catch (error) {
      this.logger.error(
        `Failed to check hash field existence: ${key}.${field}`,
        error
      );
      throw error;
    }
  }

  // List operations
  async lpush(key: string, ...values: (string | number)[]): Promise<number> {
    try {
      return await this.redis.lpush(key, ...values);
    } catch (error) {
      this.logger.error(`Failed to push to list: ${key}`, error);
      throw error;
    }
  }

  async rpush(key: string, ...values: (string | number)[]): Promise<number> {
    try {
      return await this.redis.rpush(key, ...values);
    } catch (error) {
      this.logger.error(`Failed to push to list: ${key}`, error);
      throw error;
    }
  }

  async lpop(key: string): Promise<string | null> {
    try {
      return await this.redis.lpop(key);
    } catch (error) {
      this.logger.error(`Failed to pop from list: ${key}`, error);
      throw error;
    }
  }

  async rpop(key: string): Promise<string | null> {
    try {
      return await this.redis.rpop(key);
    } catch (error) {
      this.logger.error(`Failed to pop from list: ${key}`, error);
      throw error;
    }
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    try {
      return await this.redis.lrange(key, start, stop);
    } catch (error) {
      this.logger.error(`Failed to get range from list: ${key}`, error);
      throw error;
    }
  }

  async llen(key: string): Promise<number> {
    try {
      return await this.redis.llen(key);
    } catch (error) {
      this.logger.error(`Failed to get list length: ${key}`, error);
      throw error;
    }
  }

  // Set operations
  async sadd(key: string, ...members: (string | number)[]): Promise<number> {
    try {
      return await this.redis.sadd(key, ...members);
    } catch (error) {
      this.logger.error(`Failed to add to set: ${key}`, error);
      throw error;
    }
  }

  async srem(key: string, ...members: (string | number)[]): Promise<number> {
    try {
      return await this.redis.srem(key, ...members);
    } catch (error) {
      this.logger.error(`Failed to remove from set: ${key}`, error);
      throw error;
    }
  }

  async smembers(key: string): Promise<string[]> {
    try {
      return await this.redis.smembers(key);
    } catch (error) {
      this.logger.error(`Failed to get set members: ${key}`, error);
      throw error;
    }
  }

  async sismember(key: string, member: string | number): Promise<boolean> {
    try {
      const result = await this.redis.sismember(key, member);
      return result === 1;
    } catch (error) {
      this.logger.error(`Failed to check set membership: ${key}`, error);
      throw error;
    }
  }

  // Pub/Sub operations
  async publish(channel: string, message: string): Promise<number> {
    try {
      return await this.redis.publish(channel, message);
    } catch (error) {
      this.logger.error(`Failed to publish to channel: ${channel}`, error);
      throw error;
    }
  }

  async subscribe(
    channel: string | string[],
    callback: (channel: string, message: string) => void
  ): Promise<void> {
    try {
      const subscriber = this.redis.duplicate();
      if (Array.isArray(channel)) {
        await subscriber.subscribe(...channel);
      } else {
        await subscriber.subscribe(channel);
      }
      subscriber.on("message", callback);
    } catch (error) {
      this.logger.error(`Failed to subscribe to channel: ${channel}`, error);
      throw error;
    }
  }

  // Pattern matching
  async keys(pattern: string): Promise<string[]> {
    try {
      return await this.redis.keys(pattern);
    } catch (error) {
      this.logger.error(`Failed to get keys with pattern: ${pattern}`, error);
      throw error;
    }
  }

  // Utility methods
  async ping(): Promise<string> {
    try {
      return await this.redis.ping();
    } catch (error) {
      this.logger.error("Failed to ping Redis", error);
      throw error;
    }
  }

  async flushdb(): Promise<string> {
    try {
      return await this.redis.flushdb();
    } catch (error) {
      this.logger.error("Failed to flush database", error);
      throw error;
    }
  }

  async info(section?: string): Promise<string> {
    try {
      if (section) {
        return await this.redis.info(section);
      } else {
        return await this.redis.info();
      }
    } catch (error) {
      this.logger.error("Failed to get Redis info", error);
      throw error;
    }
  }
}
