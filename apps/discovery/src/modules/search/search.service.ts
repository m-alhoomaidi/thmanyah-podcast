import { Injectable } from '@nestjs/common';
import { RedisService } from '../../providers/redis/redis.service';
import { ElasticsearchService } from '../../providers/elasticsearch/elasticsearch.service';
import { SearchEpisodesDto, SortBy, SortOrder } from './dto/search.dto';

@Injectable()
export class SearchService {
  constructor(
    private redis: RedisService,
    private elasticsearch: ElasticsearchService,
  ) {}

  async searchEpisodes(searchDto: SearchEpisodesDto) {
    const {
      q,
      podcastId,
      seasonId,
      category,
      language,
      tagId,
      personId,
      minDuration,
      maxDuration,
      publishedAfter,
      publishedBefore,
      sortBy = SortBy.PUBLISH_DATE,
      sortOrder = SortOrder.DESC,
      page = 1,
      limit = 20,
    } = searchDto;

    const from = (page - 1) * limit;
    const startTime = Date.now();

    // Generate cache key for this search
    const cacheKey = `search:episodes:${Buffer.from(JSON.stringify(searchDto)).toString('base64')}`;

    // Try to get from cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Build Elasticsearch query
    const mustClauses: any[] = [
      { term: { status: 'PUBLISHED' } },
      { range: { publishAt: { lte: 'now' } } },
    ];

    const filterClauses: any[] = [];

    // Text search with multi-field matching
    if (q) {
      mustClauses.push({
        multi_match: {
          query: q,
          fields: [
            'title^3',
            'summary^2',
            'description^1.5',
            'transcript^1',
            'podcast.title^2',
            'people.name^2',
            'tags.name^1.5',
          ],
          type: 'best_fields',
          fuzziness: 'AUTO',
          minimum_should_match: '75%',
        },
      });
    }

    // Filters
    if (podcastId) {
      filterClauses.push({ term: { 'podcast.id': podcastId } });
    }

    if (seasonId) {
      filterClauses.push({ term: { 'season.id': seasonId } });
    }

    if (category) {
      filterClauses.push({ term: { 'podcast.category': category } });
    }

    if (language) {
      filterClauses.push({ term: { 'podcast.language': language } });
    }

    if (tagId) {
      filterClauses.push({
        nested: {
          path: 'tags',
          query: { term: { 'tags.id': tagId } },
        },
      });
    }

    if (personId) {
      filterClauses.push({
        nested: {
          path: 'people',
          query: { term: { 'people.id': personId } },
        },
      });
    }

    if (minDuration || maxDuration) {
      const rangeQuery: any = {};
      if (minDuration) rangeQuery.gte = minDuration;
      if (maxDuration) rangeQuery.lte = maxDuration;
      filterClauses.push({ range: { durationSec: rangeQuery } });
    }

    if (publishedAfter || publishedBefore) {
      const rangeQuery: any = {};
      if (publishedAfter) rangeQuery.gte = publishedAfter;
      if (publishedBefore) rangeQuery.lte = publishedBefore;
      filterClauses.push({ range: { publishAt: rangeQuery } });
    }

    // Build sort array
    const sort: any[] = [];
    if (q && sortBy === SortBy.RELEVANCE) {
      sort.push('_score');
    }

    switch (sortBy) {
      case SortBy.PUBLISH_DATE:
        sort.push({ publishAt: { order: sortOrder } });
        break;
      case SortBy.DURATION:
        sort.push({ durationSec: { order: sortOrder } });
        break;
      case SortBy.TITLE:
        sort.push({ 'title.keyword': { order: sortOrder } });
        break;
    }

    // Default sort by publish date
    if (sort.length === 0) {
      sort.push({ publishAt: { order: 'desc' } });
    }

    const query = {
      bool: {
        must: mustClauses,
        filter: filterClauses,
      },
    };

    // Execute search
    const searchResult = await this.elasticsearch.searchEpisodes(
      query,
      from,
      limit,
    );

    // Get aggregations for facets
    const facets = await this.elasticsearch.getAggregations(query);

    const searchTime = Date.now() - startTime;

    const result = {
      episodes: searchResult.hits || [],
      pagination: {
        page,
        limit,
        total: searchResult.total || 0,
        totalPages: Math.ceil((searchResult.total || 0) / limit),
      },
      facets: this.transformFacets(facets),
      searchMetadata: {
        query: q,
        searchTime,
        totalResults: searchResult.total || 0,
        maxScore: searchResult.maxScore,
      },
    };

    // Cache the result for 5 minutes
    await this.redis.set(cacheKey, result, 300);

    return result;
  }

  async getAllPodcasts(
    page = 1,
    limit = 20,
    category?: string,
    language?: string,
  ) {
    const from = (page - 1) * limit;
    const cacheKey = `podcasts:${page}:${limit}:${category || 'all'}:${language || 'all'}`;

    // Try cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return cached;
    }

    const filterClauses: any[] = [];

    if (category) {
      filterClauses.push({ term: { category } });
    }

    if (language) {
      filterClauses.push({ term: { language } });
    }

    const query =
      filterClauses.length > 0
        ? { bool: { filter: filterClauses } }
        : { match_all: {} };

    const searchResult = await this.elasticsearch.searchPodcasts(
      query,
      from,
      limit,
    );

    const result = {
      podcasts: searchResult.hits || [],
      pagination: {
        page,
        limit,
        total: searchResult.total || 0,
        totalPages: Math.ceil((searchResult.total || 0) / limit),
      },
    };

    // Cache for 10 minutes
    await this.redis.set(cacheKey, result, 600);

    return result;
  }

  async getPodcastDetail(slugOrId: string) {
    const cacheKey = `podcast:detail:${slugOrId}`;

    // Try cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return cached;
    }

    // First, try to get from Redis hash (where we store podcast metadata)
    const podcastMeta = await this.redis.hget('podcasts:meta', slugOrId);
    if (!podcastMeta) {
      return null;
    }

    // Get recent episodes for this podcast from Elasticsearch
    const episodesQuery = {
      bool: {
        must: [
          { term: { status: 'PUBLISHED' } },
          { range: { publishAt: { lte: 'now' } } },
        ],
        filter: [
          {
            bool: {
              should: [
                { term: { 'podcast.id': slugOrId } },
                { term: { 'podcast.slug': slugOrId } },
              ],
            },
          },
        ],
      },
    };

    const episodesResult = await this.elasticsearch.searchEpisodes(
      episodesQuery,
      0,
      10,
    );

    const result = {
      ...podcastMeta,
      recentEpisodes: episodesResult.hits || [],
      stats: {
        totalEpisodes: episodesResult.total || 0,
        totalSeasons: (podcastMeta as any).seasons?.length || 0,
        totalDuration: (episodesResult.hits || []).reduce(
          (sum: number, ep: any) => sum + (ep.durationSec || 0),
          0,
        ),
      },
    };

    // Cache for 30 minutes
    await this.redis.set(cacheKey, result, 1800);

    return result;
  }

  async getEpisodeDetail(slugOrId: string) {
    const cacheKey = `episode:detail:${slugOrId}`;

    // Try cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Search for the episode in Elasticsearch
    const query = {
      bool: {
        must: [
          { term: { status: 'PUBLISHED' } },
          { range: { publishAt: { lte: 'now' } } },
        ],
        filter: [
          {
            bool: {
              should: [
                { term: { id: slugOrId } },
                { term: { slug: slugOrId } },
              ],
            },
          },
        ],
      },
    };

    const searchResult = await this.elasticsearch.searchEpisodes(query, 0, 1);

    if (!searchResult.hits || searchResult.hits.length === 0) {
      return null;
    }

    const episode = searchResult.hits[0];

    // Cache for 1 hour
    await this.redis.set(cacheKey, episode, 3600);

    return episode;
  }

  // Transform Elasticsearch aggregations to frontend-friendly format
  private transformFacets(facets: any) {
    if (!facets) return {};

    return {
      categories:
        facets.categories?.buckets?.map((bucket: any) => ({
          name: bucket.key,
          count: bucket.doc_count,
        })) || [],
      languages:
        facets.languages?.buckets?.map((bucket: any) => ({
          name: bucket.key,
          count: bucket.doc_count,
        })) || [],
      podcasts:
        facets.podcasts?.buckets?.map((bucket: any) => ({
          id: bucket.key,
          count: bucket.doc_count,
        })) || [],
      tags:
        facets.tags?.tag_names?.buckets?.map((bucket: any) => ({
          name: bucket.key,
          count: bucket.doc_count,
        })) || [],
      people:
        facets.people?.person_names?.buckets?.map((bucket: any) => ({
          name: bucket.key,
          count: bucket.doc_count,
        })) || [],
    };
  }

  // Additional utility methods for data management
  async syncEpisodeToSearch(episodeData: any): Promise<boolean> {
    try {
      const success = await this.elasticsearch.indexEpisode(episodeData);
      if (success) {
        // Clear related caches
        await this.clearEpisodeCaches(episodeData.id, episodeData.podcast?.id);
      }
      return success;
    } catch (error) {
      console.error('Failed to sync episode to search:', error);
      return false;
    }
  }

  async syncPodcastToSearch(podcastData: any): Promise<boolean> {
    try {
      const success = await this.elasticsearch.indexPodcast(podcastData);
      if (success) {
        // Store in Redis for quick access
        await this.redis.hset('podcasts:meta', podcastData.id, podcastData);
        await this.redis.hset('podcasts:meta', podcastData.slug, podcastData);

        // Clear related caches
        await this.clearPodcastCaches(podcastData.id);
      }
      return success;
    } catch (error) {
      console.error('Failed to sync podcast to search:', error);
      return false;
    }
  }

  private async clearEpisodeCaches(episodeId: string, podcastId?: string) {
    const keys = [
      `episode:detail:${episodeId}`,
      'search:episodes:*', // Clear all episode search caches
    ];

    if (podcastId) {
      keys.push(`podcast:detail:${podcastId}`);
    }

    for (const key of keys) {
      if (key.includes('*')) {
        // For wildcard patterns, we'd need to implement pattern deletion
        // For now, we'll skip complex cache invalidation
        continue;
      }
      await this.redis.del(key);
    }
  }

  private async clearPodcastCaches(podcastId: string) {
    const keys = [
      `podcast:detail:${podcastId}`,
      'podcasts:*', // Clear all podcast list caches
    ];

    for (const key of keys) {
      if (key.includes('*')) {
        continue;
      }
      await this.redis.del(key);
    }
  }
}
