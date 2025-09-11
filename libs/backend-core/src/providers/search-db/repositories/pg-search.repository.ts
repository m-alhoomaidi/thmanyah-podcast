import { Injectable, Logger, Inject } from "@nestjs/common";
import { Pool } from "pg";
import { SEARCH_DB } from "../search-db.provider";
import {
  SearchRepository,
  SearchIndexRecord,
  SearchResult,
  SearchOptions,
  SearchResponse,
} from "../types/search.types";

@Injectable()
export class PgSearchRepository implements SearchRepository {
  private readonly logger = new Logger(PgSearchRepository.name);

  constructor(@Inject(SEARCH_DB) private readonly pool: Pool) {}

  async insertSearchRecord(
    record: Omit<SearchIndexRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<void> {
    try {
      await this.pool.query(
        `
        INSERT INTO search_index (
          id, doc_id, kind, lang, title_text, body_text, extra_text,
          podcast_id, publish_at, status, created_at, updated_at
        ) VALUES (
          gen_random_uuid()::text,
          $1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        `,
        [
          record.docId,
          record.kind,
          record.lang,
          record.titleText,
          record.bodyText,
          record.extraText || "",
          record.podcastId,
          record.publishAt,
          record.status,
        ]
      );
    } catch (error) {
      this.logger.error("Error inserting search record:", error);
      throw error;
    }
  }

  async removeRecordsByDocId(docId: string, kind?: string): Promise<void> {
    console.log("Start removing ", { docId, kind });
    try {
      if (kind) {
        await this.pool.query(
          "DELETE FROM search_index WHERE doc_id = $1 AND kind = $2",
          [docId, kind]
        );
      } else {
        await this.pool.query("DELETE FROM search_index WHERE doc_id = $1", [
          docId,
        ]);
      }
    } catch (error) {
      this.logger.error("Error removing search records:", error);
      throw error;
    }
  }

  async removeRecordsByPodcastId(podcastId: string): Promise<void> {
    try {
      await this.pool.query("DELETE FROM search_index WHERE podcast_id = $1", [
        podcastId,
      ]);
    } catch (error) {
      this.logger.error("Error removing podcast search records:", error);
      throw error;
    }
  }

  async searchContent(
    query: string,
    options: SearchOptions = {}
  ): Promise<SearchResponse> {
    const { kind, lang, podcastId, limit = 20, offset = 0 } = options;

    try {
      // Get search results
      const results = await this.pool.query<SearchResult>(
        `
        SELECT 
          id,
          doc_id as "docId",
          kind,
          lang,
          title_text as "titleText",
          body_text as "bodyText",
          podcast_id as "podcastId",
          publish_at as "publishAt",
          ts_rank(search_vec, plainto_tsquery('simple', $1)) as rank
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', $1)
          AND ($2::text IS NULL OR kind = $2::text)
          AND ($3::text IS NULL OR lang = $3::text)
          AND ($4::text IS NULL OR podcast_id = $4::text)
        ORDER BY rank DESC, publish_at DESC NULLS LAST
        LIMIT $5
        OFFSET $6
        `,
        [query, kind, lang, podcastId, limit, offset]
      );

      // Get total count
      const totalResult = await this.pool.query<{ count: bigint }>(
        `
        SELECT COUNT(*) as count
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', $1)
          AND ($2::text IS NULL OR kind = $2::text)
          AND ($3::text IS NULL OR lang = $3::text)
          AND ($4::text IS NULL OR podcast_id = $4::text)
        `,
        [query, kind, lang, podcastId]
      );

      const total = Number(totalResult.rows[0].count);

      return { results: results.rows, total };
    } catch (error) {
      this.logger.error("Error searching content:", error);
      return { results: [], total: 0 };
    }
  }

  async searchMultilingual(
    query: string,
    preferredLang = "ar",
    options: SearchOptions = {}
  ): Promise<SearchResponse> {
    const { kind, podcastId, limit = 20, offset = 0 } = options;

    try {
      const results = await this.pool.query<
        SearchResult & { langPriority: number }
      >(
        `
        SELECT 
          id,
          doc_id as "docId",
          kind,
          lang,
          title_text as "titleText",
          body_text as "bodyText",
          podcast_id as "podcastId",
          publish_at as "publishAt",
          ts_rank(search_vec, plainto_tsquery('simple', $1)) as rank,
          CASE 
            WHEN lang = $2 THEN 1
            WHEN lang IN ('ar', 'en') THEN 2
            ELSE 3
          END as "langPriority"
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', $1)
          AND ($3::text IS NULL OR kind = $3::text)
          AND ($4::text IS NULL OR podcast_id = $4::text)
        ORDER BY "langPriority" ASC, rank DESC, publish_at DESC NULLS LAST
        LIMIT $5
        OFFSET $6
        `,
        [query, preferredLang, kind, podcastId, limit, offset]
      );

      const totalResult = await this.pool.query<{ count: bigint }>(
        `
        SELECT COUNT(*) as count
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND search_vec @@ plainto_tsquery('simple', $1)
          AND ($2::text IS NULL OR kind = $2::text)
          AND ($3::text IS NULL OR podcast_id = $3::text)
        `,
        [query, kind, podcastId]
      );

      const total = Number(totalResult.rows[0].count);

      // Remove langPriority from results
      const cleanResults = results.rows.map(
        ({ langPriority, ...result }) => result
      );

      return { results: cleanResults, total };
    } catch (error) {
      this.logger.error("Error in multilingual search:", error);
      return { results: [], total: 0 };
    }
  }

  async getSuggestions(
    query: string,
    lang?: string,
    limit = 10
  ): Promise<string[]> {
    try {
      const results = await this.pool.query<{ title: string }>(
        `
        SELECT DISTINCT title_text as title
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND title_text ILIKE $1
          AND ($2::text IS NULL OR lang = $2::text)
        ORDER BY title_text
        LIMIT $3
        `,
        [`%${query}%`, lang, limit]
      );

      return results.rows.map((r) => r.title);
    } catch (error) {
      this.logger.error("Error getting suggestions:", error);
      return [];
    }
  }

  async getRecordsByDocId(
    docId: string,
    kind?: string
  ): Promise<SearchIndexRecord[]> {
    try {
      if (kind) {
        const result = await this.pool.query<SearchIndexRecord>(
          `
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
          WHERE doc_id = $1 AND kind = $2 AND deleted_at IS NULL
          `,
          [docId, kind]
        );
        return result.rows;
      } else {
        const result = await this.pool.query<SearchIndexRecord>(
          `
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
          WHERE doc_id = $1 AND deleted_at IS NULL
          `,
          [docId]
        );
        return result.rows;
      }
    } catch (error) {
      this.logger.error("Error getting records by doc ID:", error);
      return [];
    }
  }

  async countRecords(options: SearchOptions = {}): Promise<number> {
    const { kind, lang, podcastId } = options;

    try {
      const result = await this.pool.query<{ count: bigint }>(
        `
        SELECT COUNT(*) as count
        FROM search_index
        WHERE 
          deleted_at IS NULL
          AND ($1::text IS NULL OR kind = $1::text)
          AND ($2::text IS NULL OR lang = $2::text)
          AND ($3::text IS NULL OR podcast_id = $3::text)
        `,
        [kind, lang, podcastId]
      );

      return Number(result.rows[0].count);
    } catch (error) {
      this.logger.error("Error counting records:", error);
      return 0;
    }
  }
}
