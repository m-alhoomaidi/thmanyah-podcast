import { Module } from "@nestjs/common";
import { SearchDbProvider } from "./search-db.provider";
import { SearchService } from "./search.service";
import { SearchDbBootstrapService } from "./bootstrap.service";

@Module({
  providers: [SearchDbProvider, SearchService, SearchDbBootstrapService],
  exports: [SearchService],
})
export class SearchDbModule {}
