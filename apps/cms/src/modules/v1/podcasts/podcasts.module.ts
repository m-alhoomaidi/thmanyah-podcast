import { Module } from '@nestjs/common';
import { PodcastsService } from './podcasts.service';
import { PodcastsController } from './podcasts.controller';
import { PrismaModule } from '@providers/prisma/prisma.module';
import { SearchModule } from '@v1/search/search.module';
import { PrismaPodcastRepository } from './repositories/podcast.repository';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Module({
  imports: [PrismaModule, SearchModule],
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
