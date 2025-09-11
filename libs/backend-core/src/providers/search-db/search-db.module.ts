import { Module } from "@nestjs/common";
import { SearchDbProvider } from "./search-db.provider";
import { SearchService } from "./search.service";
import { PgSearchRepository } from "./repositories/pg-search.repository";

@Module({
  providers: [SearchDbProvider, SearchService, PgSearchRepository],
  exports: [SearchService, PgSearchRepository],
})
export class SearchDbModule {}
