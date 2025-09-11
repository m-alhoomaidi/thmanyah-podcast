import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule, PrismaModule, CacheModule } from '@thmanya/backend-core';
import { AuthModule } from '../v1/auth/auth.module';
import { PodcastsModule } from '../v1/podcasts/podcasts.module';
import { EpisodesModule } from '../v1/episodes/episodes.module';
import { MediaModule } from '../v1/media/media.module';
import { SearchModule } from '../v1/search/search.module';
import { HealthController } from '../v1/health/health.controller';
import {
  LanguageInterceptor,
  PerformanceInterceptor,
} from '@thmanya/backend-core';
import { PersonModule } from '../v1/person/person.module';
import { PerformanceModule } from '../v1/performance/performance.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CacheModule,
    AuthModule,
    PodcastsModule,
    EpisodesModule,
    MediaModule,
    SearchModule,
    PersonModule,
    PerformanceModule,
    LoggerModule.forRoot(),
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LanguageInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: PerformanceInterceptor,
    },
  ],
})
export class AppModule {}
