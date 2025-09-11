import { Injectable, Logger } from '@nestjs/common';
import {
  PrismaService,
  SearchService as BackendSearchService,
  SearchOptions,
  SearchResponse,
  LoggerProvider,
} from '@thmanya/backend-core';

@Injectable()
export class SearchService {
  constructor(
    private prisma: PrismaService,
    private backendSearchService: BackendSearchService,
    private readonly logger: LoggerProvider,
  ) {}

  async indexEpisode(episodeId: string): Promise<boolean> {
    try {
      const episode = await this.prisma.episode.findUnique({
        where: { id: episodeId },
        include: {
          podcast: true,
          season: true,
          people: {
            include: { person: true },
            where: { deletedAt: null },
          },
          tags: {
            include: { tag: true },
            where: { deletedAt: null },
          },
        },
      });

      if (!episode) {
        return false;
      }

      // Convert to the payload format expected by backend-core
      const episodePayload = {
        id: episode.id,
        podcastId: episode.podcastId as string,
        status: episode.status,
        publishAt: episode.publishAt,
        deletedAt: episode.deletedAt,
        title: this.extractLocalizedText(episode.title),
        summary: this.extractLocalizedText(episode.summary),
        description: this.extractLocalizedText(episode.description),
        transcript: this.extractLocalizedText(episode.transcript),
        seasonId: episode.seasonId,
        tags:
          episode.tags
            ?.map((t) => t.tag.name)
            .filter((name): name is string => typeof name === 'string') || [],
        people:
          episode.people
            ?.map((p) => p.person.name)
            .filter((name): name is string => typeof name === 'string') || [],
      };

      return await this.backendSearchService.indexEpisode(episodePayload);
    } catch (error) {
      this.logger.error(`Error indexing episode ${episodeId}:`, error);
      return false;
    }
  }

  /**
   * Index a podcast in PostgreSQL search
   */
  async indexPodcast(podcastId: string): Promise<boolean> {
    try {
      const podcast = await this.prisma.podcast.findUnique({
        where: { id: podcastId },
      });

      if (!podcast) {
        return false;
      }

      // Convert to the payload format expected by backend-core
      const podcastPayload = {
        id: podcast.id,
        status: 'published', // Podcasts are considered published by default
        publishAt: podcast.createdAt, // Use createdAt as publishAt
        deletedAt: podcast.deletedAt,
        title: this.extractLocalizedText(podcast.title),
        description: this.extractLocalizedText(podcast.description),
        category: podcast.category,
      };

      return await this.backendSearchService.indexPodcast(podcastPayload);
    } catch (error) {
      this.logger.error(`Error indexing podcast ${podcastId}:`, error);
      return false;
    }
  }

  /**
   * Search content using PostgreSQL full-text search
   */
  async searchContent(
    query: string,
    options: SearchOptions = {},
  ): Promise<SearchResponse> {
    try {
      return await this.backendSearchService.searchContent(query, options);
    } catch (error) {
      this.logger.error('Error searching content:', error);
      return { results: [], total: 0 };
    }
  }

  /**
   * Search with language preference (multilingual)
   */
  async searchMultilingual(
    query: string,
    preferredLang = 'ar',
    options: SearchOptions = {},
  ): Promise<SearchResponse> {
    try {
      return await this.backendSearchService.searchMultilingual(
        query,
        preferredLang,
        options,
      );
    } catch (error) {
      this.logger.error('Error in multilingual search:', error);
      return { results: [], total: 0 };
    }
  }

  /**
   * Get search suggestions/autocomplete
   */
  async getSuggestions(
    query: string,
    lang?: string,
    limit = 10,
  ): Promise<string[]> {
    try {
      return await this.backendSearchService.getSuggestions(query, lang, limit);
    } catch (error) {
      this.logger.error('Error getting suggestions:', error);
      return [];
    }
  }

  // Private helper method to extract localized text from JSON fields
  private extractLocalizedText(
    jsonField: any,
  ): Record<string, string> | undefined {
    if (!jsonField) return undefined;

    // If it's already an object with language keys, return as is
    if (typeof jsonField === 'object' && !Array.isArray(jsonField)) {
      return jsonField;
    }

    // If it's a string, return undefined (no localized content)
    return undefined;
  }
}
