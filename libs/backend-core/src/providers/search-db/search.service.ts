import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";
import { SEARCH_DB } from "./search-db.provider";

type SearchParams = { q: string; page: number; limit: number };

@Injectable()
export class SearchService {
  constructor(@Inject(SEARCH_DB) private readonly pool: Pool) {}

  async search({ q, page, limit }: SearchParams) {
    const offset = (page - 1) * limit;

    const sql = `
      WITH q AS (SELECT plainto_tsquery('simple', unaccent($1)) AS query),
      base AS (
        SELECT
          si.id, si.doc_id, si.kind, si.lang, si.title_text, si.body_text,
          si.extra_text, si.podcast_id, si.publish_at, si.status,
          ts_rank_cd(si.search_vec, (SELECT query FROM q)) AS score,
          ts_headline('simple', si.body_text, (SELECT query FROM q),
            'StartSel=<em>,StopSel=</em>,MaxFragments=2,MaxWords=20') AS snippet
        FROM search_index si
        WHERE si.deleted_at IS NULL
          AND (si.status IS NULL OR UPPER(si.status) = 'published')
          AND (si.publish_at IS NULL OR si.publish_at <= NOW())
          AND si.search_vec @@ (SELECT query FROM q)
      ),
      ranked AS (
        SELECT *, COUNT(*) OVER() AS total
        FROM base
      )
      SELECT id, doc_id, kind, lang, title_text, snippet,
             podcast_id, publish_at, status, score, total
      FROM ranked
      ORDER BY score DESC NULLS LAST, publish_at DESC NULLS LAST, id
      OFFSET $2 LIMIT $3
    `;

    const { rows } = await this.pool.query(sql, [q, offset, limit]);

    const total = rows[0]?.total ? Number(rows[0].total) : 0;
    const items = rows.map((r) => ({
      id: r.id,
      docId: r.doc_id,
      type: r.kind,
      language: r.lang,
      title: r.title_text,
      snippet: r.snippet,
      podcastId: r.podcast_id,
      publishedAt: r.publish_at,
      status: r.status,
      score: Number(r.score),
    }));

    return { total, items };
  }
}
