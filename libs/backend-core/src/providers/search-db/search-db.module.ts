import { Module } from "@nestjs/common";
import { SearchDbProvider } from "./search-db.provider";
import { SearchService } from "./search.service";
import { CachedSearchService } from "./cached-search.service";
import { PgSearchRepository } from "./repositories/pg-search.repository";
import { CacheModule } from "../cache/cache.module";

@Module({
  imports: [CacheModule],
  providers: [
    SearchDbProvider,
    SearchService,
    CachedSearchService,
    PgSearchRepository,
  ],
  exports: [SearchService, CachedSearchService, PgSearchRepository],
})
export class SearchDbModule {}
