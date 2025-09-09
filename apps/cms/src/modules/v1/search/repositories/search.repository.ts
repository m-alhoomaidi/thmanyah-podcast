import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@providers/prisma/prisma.service';
import {
  SearchRepository,
  SearchIndexRecord,
  SearchResult,
  SearchOptions,
  SearchResponse,
} from './search.repository.interface';

@Injectable()
export class PrismaSearchRepository implements SearchRepository {
  private readonly logger = new Logger(PrismaSearchRepository.name);

  constructor(private prisma: PrismaService) {}

  async insertSearchRecord(
    record: Omit<SearchIndexRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        INSERT INTO search_index (
          id, doc_id, kind, lang, title_text, body_text, extra_text,
          podcast_id, publish_at, status, created_at, updated_at
        ) VALUES (
          gen_random_uuid()::text,
          ${record.docId},
          ${record.kind},
          ${record.lang},
          ${record.titleText},
          ${record.bodyText},
          ${record.extraText || ''},
          ${record.podcastId},
          ${record.publishAt},
          ${record.status},
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP
        )
      `;
    } catch (error) {
      this.logger.error('Error inserting search record:', error);
      throw error;
    }
  }

  async removeRecordsByDocId(docId: string, kind?: string): Promise<void> {
    try {
      if (kind) {
        await this.prisma.$executeRaw`
          DELETE FROM search_index 
          WHERE doc_id = ${docId} AND kind = ${kind}
        `;
      } else {
        await this.prisma.$executeRaw`
          DELETE FROM search_index WHERE doc_id = ${docId}
        `;
      }
    } catch (error) {
      this.logger.error('Error removing search records:', error);
      throw error;
    }
  }

  async removeRecordsByPodcastId(podcastId: string): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        DELETE FROM search_index WHERE podcast_id = ${podcastId}
      `;
    } catch (error) {
      this.logger.error('Error removing podcast search records:', error);
      throw error;
    }
  }

  async searchContent(
    query: string,
    options: SearchOptions = {},
  ): Promise<SearchResponse> {
    const { kind, lang, podcastId, limit = 20, offset = 0 } = options;

    try {
      // Get search results
      const results = await this.prisma.$queryRaw<SearchResult[]>`
        SELECT 
          id,
          doc_id as "docId",
          kind,
          lang,
          title_text as "titleText",
          body_text as "bodyText",
          podcast_id as "podcastId",
          publish_at as "publishAt",
          ts_rank(search_vec, plainto_tsquery('simple', ${query})) as rank
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', ${query})
          AND (${kind}::text IS NULL OR kind = ${kind}::text)
          AND (${lang}::text IS NULL OR lang = ${lang}::text)
          AND (${podcastId}::text IS NULL OR podcast_id = ${podcastId}::text)
        ORDER BY rank DESC, publish_at DESC NULLS LAST
        LIMIT ${limit}
        OFFSET ${offset}
      `;

      // Get total count
      const totalResult = await this.prisma.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(*) as count
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', ${query})
          AND (${kind}::text IS NULL OR kind = ${kind}::text)
          AND (${lang}::text IS NULL OR lang = ${lang}::text)
          AND (${podcastId}::text IS NULL OR podcast_id = ${podcastId}::text)
      `;

      const total = Number(totalResult[0].count);

      return { results, total };
    } catch (error) {
      this.logger.error('Error searching content:', error);
      return { results: [], total: 0 };
    }
  }

  async searchMultilingual(
    query: string,
    preferredLang = 'ar',
    options: SearchOptions = {},
  ): Promise<SearchResponse> {
    const { kind, podcastId, limit = 20, offset = 0 } = options;

    try {
      const results = await this.prisma.$queryRaw<
        (SearchResult & { langPriority: number })[]
      >`
        SELECT 
          id,
          doc_id as "docId",
          kind,
          lang,
          title_text as "titleText",
          body_text as "bodyText",
          podcast_id as "podcastId",
          publish_at as "publishAt",
          ts_rank(search_vec, plainto_tsquery('simple', ${query})) as rank,
          CASE 
            WHEN lang = ${preferredLang} THEN 1
            WHEN lang IN ('ar', 'en') THEN 2
            ELSE 3
          END as "langPriority"
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', ${query})
          AND (${kind}::text IS NULL OR kind = ${kind}::text)
          AND (${podcastId}::text IS NULL OR podcast_id = ${podcastId}::text)
        ORDER BY "langPriority" ASC, rank DESC, publish_at DESC NULLS LAST
        LIMIT ${limit}
        OFFSET ${offset}
      `;

      const totalResult = await this.prisma.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(*) as count
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', ${query})
          AND (${kind}::text IS NULL OR kind = ${kind}::text)
          AND (${podcastId}::text IS NULL OR podcast_id = ${podcastId}::text)
      `;

      const total = Number(totalResult[0].count);

      // Remove langPriority from results
      const cleanResults = results.map(({ langPriority, ...result }) => result);

      return { results: cleanResults, total };
    } catch (error) {
      this.logger.error('Error in multilingual search:', error);
      return { results: [], total: 0 };
    }
  }

  async getSuggestions(
    query: string,
    lang?: string,
    limit = 10,
  ): Promise<string[]> {
    try {
      const results = await this.prisma.$queryRaw<{ title: string }[]>`
        SELECT DISTINCT title_text as title
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND title_text ILIKE ${`%${query}%`}
          AND (${lang}::text IS NULL OR lang = ${lang}::text)
        ORDER BY title_text
        LIMIT ${limit}
      `;

      return results.map((r) => r.title);
    } catch (error) {
      this.logger.error('Error getting suggestions:', error);
      return [];
    }
  }

  async getRecordsByDocId(
    docId: string,
    kind?: string,
  ): Promise<SearchIndexRecord[]> {
    try {
      if (kind) {
        return await this.prisma.$queryRaw<SearchIndexRecord[]>`
          SELECT 
            id,
            doc_id as "docId",
            kind,
            lang,
            title_text as "titleText",
            body_text as "bodyText",
            extra_text as "extraText",
            podcast_id as "podcastId",
            publish_at as "publishAt",
            status,
            created_at as "createdAt",
            updated_at as "updatedAt"
          FROM search_index
          WHERE doc_id = ${docId} AND kind = ${kind} AND deleted_at IS NULL
        `;
      } else {
        return await this.prisma.$queryRaw<SearchIndexRecord[]>`
          SELECT 
            id,
            doc_id as "docId",
            kind,
            lang,
            title_text as "titleText",
            body_text as "bodyText",
            extra_text as "extraText",
            podcast_id as "podcastId",
            publish_at as "publishAt",
            status,
            created_at as "createdAt",
            updated_at as "updatedAt"
          FROM search_index
          WHERE doc_id = ${docId} AND deleted_at IS NULL
        `;
      }
    } catch (error) {
      this.logger.error('Error getting records by doc ID:', error);
      return [];
    }
  }

  async countRecords(options: SearchOptions = {}): Promise<number> {
    const { kind, lang, podcastId } = options;

    try {
      const result = await this.prisma.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(*) as count
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND (${kind}::text IS NULL OR kind = ${kind}::text)
          AND (${lang}::text IS NULL OR lang = ${lang}::text)
          AND (${podcastId}::text IS NULL OR podcast_id = ${podcastId}::text)
      `;

      return Number(result[0].count);
    } catch (error) {
      this.logger.error('Error counting records:', error);
      return 0;
    }
  }
}
