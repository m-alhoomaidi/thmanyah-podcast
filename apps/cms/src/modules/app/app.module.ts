import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../providers/prisma/prisma.module';
import { AuthModule } from '../v1/auth/auth.module';
import { PodcastsModule } from '../v1/podcasts/podcasts.module';
import { EpisodesModule } from '../v1/episodes/episodes.module';
import { MediaModule } from '../v1/media/media.module';
import { LanguageInterceptor } from '@thmanya/backend-core';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    PodcastsModule,
    EpisodesModule,
    MediaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LanguageInterceptor,
    },
  ],
})
export class AppModule {}
