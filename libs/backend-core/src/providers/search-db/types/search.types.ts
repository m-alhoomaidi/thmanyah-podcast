export interface SearchIndexRecord {
  id: string;
  docId: string;
  kind: 'episode' | 'podcast';
  lang: string;
  titleText: string;
  bodyText: string;
  extraText?: string;
  podcastId?: string;
  publishAt?: Date;
  status?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchResult {
  id: string;
  docId: string;
  kind: string;
  lang: string;
  titleText: string;
  bodyText: string;
  podcastId?: string;
  publishAt?: Date;
  rank: number;
}

export interface SearchOptions {
  kind?: 'episode' | 'podcast';
  lang?: string;
  podcastId?: string;
  limit?: number;
  offset?: number;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
}

export interface SearchParams {
  q: string;
  page: number;
  limit: number;
}

export interface SearchRepository {
  // Index operations
  insertSearchRecord(
    record: Omit<SearchIndexRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<void>;

  removeRecordsByDocId(docId: string, kind?: string): Promise<void>;

  removeRecordsByPodcastId(podcastId: string): Promise<void>;

  // Search operations
  searchContent(
    query: string,
    options?: SearchOptions,
  ): Promise<SearchResponse>;

  searchMultilingual(
    query: string,
    preferredLang?: string,
    options?: SearchOptions,
  ): Promise<SearchResponse>;

  getSuggestions(
    query: string,
    lang?: string,
    limit?: number,
  ): Promise<string[]>;

  // Utility operations
  getRecordsByDocId(docId: string, kind?: string): Promise<SearchIndexRecord[]>;

  countRecords(options?: SearchOptions): Promise<number>;
}
