import { Injectable } from '@nestjs/common';
import { CachedSearchService } from '@thmanya/backend-core';

@Injectable()
export class SearchService {
  constructor(private cachedSearchService: CachedSearchService) {}

  async search({ q, page, limit }) {
    return this.cachedSearchService.search({ q, page, limit });
  }
}
