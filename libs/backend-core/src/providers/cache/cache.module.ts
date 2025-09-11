import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { CacheService } from "./cache.service";
import { RedisClient } from "../../clients/redis.client";
import { RedisConfig } from "../../interfaces";

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: RedisClient,
      useFactory: (configService: ConfigService) => {
        const config: RedisConfig = {
          host: configService.get("REDIS_HOST", "localhost"),
          port: configService.get("REDIS_PORT", 6379),
          password: configService.get("REDIS_PASSWORD"),
          db: configService.get("REDIS_DB", 0),
          keyPrefix: configService.get("REDIS_KEY_PREFIX", ""),
          maxRetriesPerRequest: 3,
          lazyConnect: true,
          connectTimeout: 10000,
          commandTimeout: 5000,
        };
        return new RedisClient(config);
      },
      inject: [ConfigService],
    },
    CacheService,
  ],
  exports: [CacheService, RedisClient],
})
export class CacheModule {}
