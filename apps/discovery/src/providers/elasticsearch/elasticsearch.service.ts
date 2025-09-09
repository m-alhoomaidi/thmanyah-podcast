import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

export interface EpisodeDocument {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  transcript?: string;
  publishAt: string;
  durationSec?: number;
  status: string;
  thumbKey?: string;
  mediaKey?: string;
  captionsKey?: string;
  metadata?: any;
  podcast: {
    id: string;
    title: string;
    slug: string;
    category?: string;
    language: string;
    coverKey?: string;
  };
  season?: {
    id: string;
    number: number;
  };
  people: Array<{
    id: string;
    name: string;
    role?: string;
    avatarKey?: string;
  }>;
  tags: Array<{
    id: string;
    name: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface PodcastDocument {
  id: string;
  title: string;
  slug: string;
  description?: string;
  category?: string;
  language: string;
  coverKey?: string;
  episodeCount: number;
  totalDuration?: number;
  latestEpisodeDate?: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class ElasticsearchService implements OnModuleInit {
  private readonly logger = new Logger(ElasticsearchService.name);
  private readonly client: Client;
  private readonly episodeIndex = 'episodes';
  private readonly podcastIndex = 'podcasts';

  constructor(private configService: ConfigService) {
    this.client = new Client({
      node: this.configService.get(
        'ELASTICSEARCH_URL',
        'http://localhost:9200',
      ),
      auth: {
        username: this.configService.get('ELASTICSEARCH_USERNAME', 'elastic'),
        password: this.configService.get('ELASTICSEARCH_PASSWORD', 'changeme'),
      },
      maxRetries: 5,
      requestTimeout: 60000,
      sniffOnStart: true,
    });
  }

  async onModuleInit() {
    try {
      await this.createIndices();
      this.logger.log('Elasticsearch service initialized');
    } catch (error) {
      this.logger.error('Failed to initialize Elasticsearch:', error);
    }
  }

  private async createIndices() {
    // Create episodes index
    const episodeIndexExists = await this.client.indices.exists({
      index: this.episodeIndex,
    });

    if (!episodeIndexExists) {
      await this.client.indices.create({
        index: this.episodeIndex,
        body: {
          settings: {
            number_of_shards: 2,
            number_of_replicas: 1,
            analysis: {
              analyzer: {
                arabic_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'arabic_normalization', 'stop_arabic'],
                },
                multilingual_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'asciifolding', 'stop'],
                },
                autocomplete: {
                  type: 'custom',
                  tokenizer: 'autocomplete',
                  filter: ['lowercase'],
                },
              },
              filter: {
                stop_arabic: {
                  type: 'stop',
                  stopwords: '_arabic_',
                },
              },
              tokenizer: {
                autocomplete: {
                  type: 'edge_ngram',
                  min_gram: 2,
                  max_gram: 20,
                  token_chars: ['letter', 'digit'],
                },
              },
            },
          },
          mappings: {
            properties: {
              id: { type: 'keyword' },
              title: {
                type: 'text',
                analyzer: 'arabic_analyzer',
                fields: {
                  autocomplete: { type: 'text', analyzer: 'autocomplete' },
                  keyword: { type: 'keyword' },
                },
              },
              slug: { type: 'keyword' },
              summary: { type: 'text', analyzer: 'arabic_analyzer' },
              description: { type: 'text', analyzer: 'arabic_analyzer' },
              transcript: { type: 'text', analyzer: 'arabic_analyzer' },
              publishAt: { type: 'date' },
              durationSec: { type: 'integer' },
              status: { type: 'keyword' },
              thumbKey: { type: 'keyword' },
              mediaKey: { type: 'keyword' },
              captionsKey: { type: 'keyword' },
              metadata: { type: 'object', enabled: false },
              podcast: {
                type: 'object',
                properties: {
                  id: { type: 'keyword' },
                  title: { type: 'text', analyzer: 'arabic_analyzer' },
                  slug: { type: 'keyword' },
                  category: { type: 'keyword' },
                  language: { type: 'keyword' },
                  coverKey: { type: 'keyword' },
                },
              },
              season: {
                type: 'object',
                properties: {
                  id: { type: 'keyword' },
                  number: { type: 'integer' },
                },
              },
              people: {
                type: 'nested',
                properties: {
                  id: { type: 'keyword' },
                  name: { type: 'text', analyzer: 'arabic_analyzer' },
                  role: { type: 'keyword' },
                  avatarKey: { type: 'keyword' },
                },
              },
              tags: {
                type: 'nested',
                properties: {
                  id: { type: 'keyword' },
                  name: { type: 'keyword' },
                },
              },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
        },
      });
      this.logger.log('Episodes index created');
    }

    // Create podcasts index
    const podcastIndexExists = await this.client.indices.exists({
      index: this.podcastIndex,
    });

    if (!podcastIndexExists) {
      await this.client.indices.create({
        index: this.podcastIndex,
        body: {
          settings: {
            number_of_shards: 1,
            number_of_replicas: 1,
            analysis: {
              analyzer: {
                arabic_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'arabic_normalization', 'stop_arabic'],
                },
                multilingual_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'asciifolding', 'stop'],
                },
              },
              filter: {
                stop_arabic: {
                  type: 'stop',
                  stopwords: '_arabic_',
                },
              },
            },
          },
          mappings: {
            properties: {
              id: { type: 'keyword' },
              title: { type: 'text', analyzer: 'arabic_analyzer' },
              slug: { type: 'keyword' },
              description: { type: 'text', analyzer: 'arabic_analyzer' },
              category: { type: 'keyword' },
              language: { type: 'keyword' },
              coverKey: { type: 'keyword' },
              episodeCount: { type: 'integer' },
              totalDuration: { type: 'integer' },
              latestEpisodeDate: { type: 'date' },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
        },
      });
      this.logger.log('Podcasts index created');
    }
  }

  // Episode operations
  async indexEpisode(episode: EpisodeDocument): Promise<boolean> {
    try {
      await this.client.index({
        index: this.episodeIndex,
        id: episode.id,
        body: episode,
        refresh: 'wait_for',
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to index episode ${episode.id}:`, error);
      return false;
    }
  }

  async deleteEpisode(episodeId: string): Promise<boolean> {
    try {
      await this.client.delete({
        index: this.episodeIndex,
        id: episodeId,
        refresh: 'wait_for',
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete episode ${episodeId}:`, error);
      return false;
    }
  }

  async searchEpisodes(
    query: any,
    from: number = 0,
    size: number = 20,
  ): Promise<any> {
    try {
      const response = await this.client.search({
        index: this.episodeIndex,
        body: {
          query,
          from,
          size,
          sort: [{ publishAt: { order: 'desc' } }],
          highlight: {
            fields: {
              title: {},
              summary: {},
              description: {},
              transcript: {},
            },
          },
        },
      });

      return {
        hits: response.hits.hits.map((hit: any) => ({
          ...hit._source,
          _score: hit._score,
          highlight: hit.highlight,
        })),
        total: typeof response.hits.total === 'number' ? response.hits.total : response.hits.total?.value || 0,
        maxScore: response.hits.max_score,
      };
    } catch (error) {
      this.logger.error('Failed to search episodes:', error);
      return { hits: [], total: 0, maxScore: 0 };
    }
  }

  // Podcast operations
  async indexPodcast(podcast: PodcastDocument): Promise<boolean> {
    try {
      await this.client.index({
        index: this.podcastIndex,
        id: podcast.id,
        body: podcast,
        refresh: 'wait_for',
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to index podcast ${podcast.id}:`, error);
      return false;
    }
  }

  async deletePodcast(podcastId: string): Promise<boolean> {
    try {
      await this.client.delete({
        index: this.podcastIndex,
        id: podcastId,
        refresh: 'wait_for',
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete podcast ${podcastId}:`, error);
      return false;
    }
  }

  async searchPodcasts(
    query: any,
    from: number = 0,
    size: number = 20,
  ): Promise<any> {
    try {
      const response = await this.client.search({
        index: this.podcastIndex,
        body: {
          query,
          from,
          size,
          sort: [{ episodeCount: { order: 'desc' } }],
        },
      });

      return {
        hits: response.hits.hits.map((hit: any) => hit._source),
        total: typeof response.hits.total === 'number' ? response.hits.total : response.hits.total?.value || 0,
      };
    } catch (error) {
      this.logger.error('Failed to search podcasts:', error);
      return { hits: [], total: 0 };
    }
  }

  // Aggregations for facets
  async getAggregations(filters: any = {}): Promise<any> {
    try {
      const response = await this.client.search({
        index: this.episodeIndex,
        body: {
          size: 0,
          query: filters,
          aggs: {
            categories: {
              terms: { field: 'podcast.category', size: 20 },
            },
            languages: {
              terms: { field: 'podcast.language', size: 10 },
            },
            podcasts: {
              terms: { field: 'podcast.id', size: 50 },
            },
            tags: {
              nested: { path: 'tags' },
              aggs: {
                tag_names: {
                  terms: { field: 'tags.name', size: 50 },
                },
              },
            },
            people: {
              nested: { path: 'people' },
              aggs: {
                person_names: {
                  terms: { field: 'people.name', size: 50 },
                },
              },
            },
          },
        },
      });

      return response.aggregations;
    } catch (error) {
      this.logger.error('Failed to get aggregations:', error);
      return {};
    }
  }

  // Autocomplete suggestions
  async getSuggestions(text: string): Promise<string[]> {
    try {
      const response = await this.client.search({
        index: this.episodeIndex,
        body: {
          size: 0,
          suggest: {
            title_suggest: {
              text,
              completion: {
                field: 'title.autocomplete',
                size: 10,
              },
            },
          },
        },
      });

      const suggestions = response.suggest?.title_suggest?.[0]?.options;
      if (Array.isArray(suggestions)) {
        return suggestions.map((option: any) => option.text);
      }
      return [];
    } catch (error) {
      this.logger.error('Failed to get suggestions:', error);
      return [];
    }
  }

  // Health check
  async ping(): Promise<boolean> {
    try {
      const response = await this.client.ping();
      return response === true;
    } catch (error) {
      this.logger.error('Elasticsearch ping failed:', error);
      return false;
    }
  }

  // Bulk operations for data synchronization
  async bulkIndexEpisodes(
    episodes: EpisodeDocument[],
  ): Promise<{ indexed: number; errors: any[] }> {
    if (episodes.length === 0) return { indexed: 0, errors: [] };

    try {
      const body = episodes.flatMap((episode) => [
        { index: { _index: this.episodeIndex, _id: episode.id } },
        episode,
      ]);

      const response = await this.client.bulk({
        refresh: 'wait_for',
        body,
      });

      const errors = response.items
        .filter((item: any) => item.index.error)
        .map((item: any) => item.index.error);

      return {
        indexed: episodes.length - errors.length,
        errors,
      };
    } catch (error) {
      this.logger.error('Failed to bulk index episodes:', error);
      return { indexed: 0, errors: [error] };
    }
  }
}
