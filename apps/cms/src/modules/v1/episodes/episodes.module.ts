import { Module } from '@nestjs/common';
import { EpisodesService } from './episodes.service';
import { EpisodesController, PeopleController, TagsController } from './episodes.controller';
import { MediaHelperService } from '@v1/media/services/media-helper.service';
import { PrismaModule } from '@providers/prisma/prisma.module';
import { MediaModule } from '@v1/media/media.module';
import { SearchModule } from '@v1/search/search.module';
import { PrismaEpisodeRepository } from './repositories/episode.repository';
import { PrismaPersonRepository } from '@v1/people/repositories/person.repository';
import { PrismaTagRepository } from '@v1/tags/repositories/tag.repository';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Module({
  imports: [MediaModule, PrismaModule, SearchModule],
  controllers: [EpisodesController, PeopleController, TagsController],
  providers: [
    EpisodesService,
    MediaHelperService,
    {
      provide: REPOSITORY_TOKENS.EPISODE_REPOSITORY,
      useClass: PrismaEpisodeRepository,
    },
    {
      provide: REPOSITORY_TOKENS.PERSON_REPOSITORY,
      useClass: PrismaPersonRepository,
    },
    {
      provide: REPOSITORY_TOKENS.TAG_REPOSITORY,
      useClass: PrismaTagRepository,
    },
  ],
  exports: [
    EpisodesService,
    REPOSITORY_TOKENS.EPISODE_REPOSITORY,
    REPOSITORY_TOKENS.PERSON_REPOSITORY,
    REPOSITORY_TOKENS.TAG_REPOSITORY,
  ],
})
export class EpisodesModule {}
