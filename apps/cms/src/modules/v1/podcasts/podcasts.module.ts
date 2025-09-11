import { Module } from '@nestjs/common';
import { PodcastsService } from './podcasts.service';
import { PodcastsController } from './podcasts.controller';
import { PrismaModule, CacheModule } from '@thmanya/backend-core';
import { SearchModule } from '@v1/search/search.module';
import { AuthModule } from '@v1/auth/auth.module';
import { PrismaPodcastRepository } from './repositories/podcast.repository';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Module({
  imports: [PrismaModule, CacheModule, SearchModule, AuthModule],
  controllers: [PodcastsController],
  providers: [
    PodcastsService,
    {
      provide: REPOSITORY_TOKENS.PODCAST_REPOSITORY,
      useClass: PrismaPodcastRepository,
    },
  ],
  exports: [PodcastsService, REPOSITORY_TOKENS.PODCAST_REPOSITORY],
})
export class PodcastsModule {}
