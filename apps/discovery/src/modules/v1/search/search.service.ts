import { Injectable } from '@nestjs/common';
import {
  SearchService as BackendSearchService,
  
} from '@thmanya/backend-core';
@Injectable()
export class SearchService {
  constructor(private backendSearchService: BackendSearchService) {}

  async search({ q, page, limit }) {
    return this.backendSearchService.search({ q, page, limit });
  }
}
