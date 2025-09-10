import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { CmsModule } from '../../providers/cms/cms.module';
import cmsConfig from '../../configs/cms.config';
import { PrismaModule } from '@thmanya/backend-core';
import { AppService } from './app.service';
import { SearchModule } from '../v1/search/search.module';
import { AnalyticsModule } from '../v1/analytics/analytics.module';
import { PopularModule } from '../v1/popular/popular.module';
import { MetricsModule } from '../v1/metrics/metrics.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [cmsConfig],
    }),
    PrismaModule,
    CmsModule,
    SearchModule,
    AnalyticsModule,
    PopularModule,
    MetricsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
