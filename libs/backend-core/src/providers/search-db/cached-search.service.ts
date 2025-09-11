import { Injectable, Logger } from "@nestjs/common";
import { SearchService } from "./search.service";
import { CacheService } from "../cache/cache.service";
import { SearchParams, SearchResponse } from "./types/search.types";

@Injectable()
export class CachedSearchService {
  private readonly logger = new Logger(CachedSearchService.name);
  private readonly CACHE_TTL = 600; // 10 minutes for search results
  private readonly CACHE_KEYS = {
    SEARCH: (q: string, page: number, limit: number) =>
      `search:${q}:${page}:${limit}`,
    SEARCH_CONTENT: (query: string, options: any) =>
      `search:content:${query}:${JSON.stringify(options)}`,
  };

  constructor(
    private searchService: SearchService,
    private cacheService: CacheService
  ) {}

  async search({ q, page, limit }: SearchParams) {
    const cacheKey = this.CACHE_KEYS.SEARCH(q, page, limit);

    return this.cacheService.getOrSet(
      cacheKey,
      async () => {
        this.logger.log(
          `Searching for: "${q}" (page: ${page}, limit: ${limit})`
        );
        const startTime = Date.now();

        const result = await this.searchService.search({ q, page, limit });

        const searchTime = Date.now() - startTime;
        this.logger.log(`Search completed in ${searchTime}ms`);

        return {
          ...result,
          searchTime,
        };
      },
      this.CACHE_TTL
    );
  }

  async searchContent(
    query: string,
    options: any = {}
  ): Promise<SearchResponse> {
    const cacheKey = this.CACHE_KEYS.SEARCH_CONTENT(query, options);

    return this.cacheService.getOrSet(
      cacheKey,
      async () => {
        this.logger.log(`Searching content: "${query}"`);
        const startTime = Date.now();

        const result = await this.searchService.searchContent(query, options);

        const searchTime = Date.now() - startTime;
        this.logger.log(`Content search completed in ${searchTime}ms`);

        return result;
      },
      this.CACHE_TTL
    );
  }

  /**
   * Invalidate search caches for a specific query or all searches
   */
  async invalidateSearchCache(query?: string) {
    if (query) {
      // Invalidate specific query
      const pattern = `search:*${query}*`;
      await this.cacheService.invalidatePattern(pattern);
    } else {
      // Invalidate all search caches
      await this.cacheService.invalidatePattern("search:*");
    }
  }

  /**
   * Get search cache statistics
   */
  async getSearchCacheStats() {
    const stats = await this.cacheService.getStats();
    const searchKeys = await this.cacheService.getClient().keys("search:*");

    return {
      ...stats,
      searchKeysCount: searchKeys.length,
    };
  }
}
