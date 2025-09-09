import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@providers/prisma/prisma.module';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { PrismaSearchRepository } from './repositories/search.repository';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [SearchController],
  providers: [
    SearchService, // PostgreSQL full-text search
    {
      provide: REPOSITORY_TOKENS.SEARCH_REPOSITORY,
      useClass: PrismaSearchRepository,
    },
  ],
  exports: [SearchService, REPOSITORY_TOKENS.SEARCH_REPOSITORY],
})
export class SearchModule {}
