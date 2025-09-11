import { Module } from '@nestjs/common';
import { EpisodesService } from './episodes.service';
import { EpisodesController, TagsController } from './episodes.controller';
import { MediaHelperService } from '@v1/media/services/media-helper.service';
import { PrismaModule, CacheModule } from '@thmanya/backend-core';
import { MediaModule } from '@v1/media/media.module';
import { SearchModule } from '@v1/search/search.module';
import { AuthModule } from '@v1/auth/auth.module';
import { PrismaEpisodeRepository } from './repositories/episode.repository';
import { PrismaTagRepository } from '@v1/tags/repositories/tag.repository';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Module({
  imports: [MediaModule, PrismaModule, CacheModule, SearchModule, AuthModule],
  controllers: [EpisodesController, TagsController],
  providers: [
    EpisodesService,
    MediaHelperService,
    {
      provide: REPOSITORY_TOKENS.EPISODE_REPOSITORY,
      useClass: PrismaEpisodeRepository,
    },

    {
      provide: REPOSITORY_TOKENS.TAG_REPOSITORY,
      useClass: PrismaTagRepository,
    },
  ],
  exports: [
    EpisodesService,
    REPOSITORY_TOKENS.EPISODE_REPOSITORY,
    REPOSITORY_TOKENS.TAG_REPOSITORY,
  ],
})
export class EpisodesModule {}
