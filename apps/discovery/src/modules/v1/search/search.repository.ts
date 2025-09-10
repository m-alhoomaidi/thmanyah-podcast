import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';

type SearchParams = { q: string; page: number; limit: number };

@Injectable()
export class SearchRepository {
  constructor(private readonly prisma: PrismaService) {}

  async search({ q, page, limit }: SearchParams) {
    const offset = (page - 1) * limit;

    const rows: any[] = await this.prisma.$queryRaw`
      WITH q AS (
        SELECT plainto_tsquery('simple', ${q}) AS query
      ),
      base AS (
        SELECT
          si.id,
          si.doc_id,
          si.kind,
          si.lang,
          si.title_text,
          si.body_text,
          si.extra_text,
          si.podcast_id,
          si.publish_at,
          si.status,
          ts_rank_cd(si.search_vec, (SELECT query FROM q)) AS score,
          ts_headline(
            'simple',
            si.body_text,
            (SELECT query FROM q),
            'StartSel=<em>,StopSel=</em>,MaxFragments=2,MaxWords=20'
          ) AS snippet
        FROM search_index si
        WHERE
          si.deleted_at IS NULL
          AND (si.status IS NULL OR si.status = 'published')
          AND (si.publish_at IS NULL OR si.publish_at <= NOW())
          AND si.search_vec @@ (SELECT query FROM q)
      ),
      ranked AS (
        SELECT
          *,
          COUNT(*) OVER() AS total
        FROM base
      )
      SELECT
        id, doc_id, kind, lang, title_text, snippet, podcast_id, publish_at, status, score, total
      FROM ranked
      ORDER BY score DESC NULLS LAST, publish_at DESC NULLS LAST, id
      OFFSET ${offset}
      LIMIT ${limit};
    `;

    const total = rows[0]?.total ? Number(rows[0].total) : 0;

    const items = rows.map((r) => ({
      id: r.id as string,
      docId: r.doc_id as string,
      type: r.kind as string, // program | episode (your writer decides)
      language: r.lang as string, // 'ar' | 'en' ...
      title: r.title_text as string,
      snippet: r.snippet as string, // includes <em>...</em>
      podcastId: r.podcast_id as string | null,
      publishedAt: r.publish_at as Date | null,
      status: r.status as string | null,
      score: typeof r.score === 'number' ? r.score : Number(r.score),
    }));

    return { total, items };
  }
}
