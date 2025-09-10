import { Injectable } from '@nestjs/common';
import { SearchRepository } from './search.repository';

@Injectable()
export class SearchService {
  constructor(private readonly searchRepo: SearchRepository) {}

  async search({ q, page, limit }) {
    return this.searchRepo.search({ q, page, limit });
  }
}
