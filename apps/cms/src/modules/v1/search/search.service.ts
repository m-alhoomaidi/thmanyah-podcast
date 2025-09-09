import { Injectable, Logger, Inject } from '@nestjs/common';
import { PrismaService } from '@providers/prisma/prisma.service';
import {
  SearchIndexRecord,
  SearchRepository,
  SearchResult,
} from './repositories/search.repository.interface';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(REPOSITORY_TOKENS.SEARCH_REPOSITORY)
    private searchRepository: SearchRepository,
  ) {}

  /**
   * Index an episode in PostgreSQL search
   */
  async indexEpisode(episodeId: string): Promise<boolean> {
    try {
      // First, get the episode with all related data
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

      if (!episode || episode.deletedAt || episode.status !== 'PUBLISHED') {
        // Remove from search if exists
        await this.searchRepository.removeRecordsByDocId(episodeId, 'episode');
        return true;
      }

      // Remove existing search records for this episode
      await this.searchRepository.removeRecordsByDocId(episodeId, 'episode');

      // Create search records for each language
      const supportedLanguages = ['ar', 'en'];
      let indexedCount = 0;

      for (const lang of supportedLanguages) {
        const hasContent = this.hasContentForLanguage(episode, lang);

        if (hasContent) {
          const searchRecord = this.createEpisodeSearchRecord(episode, lang);
          await this.searchRepository.insertSearchRecord(searchRecord);
          indexedCount++;
        }
      }

      this.logger.log(
        `Indexed episode ${episodeId} in ${indexedCount} language(s)`,
      );
      return true;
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

      if (!podcast || podcast.deletedAt) {
        await this.searchRepository.removeRecordsByDocId(podcastId, 'podcast');
        return true;
      }

      // Remove existing search records
      await this.searchRepository.removeRecordsByDocId(podcastId, 'podcast');

      // Create search records for each language
      const supportedLanguages = ['ar', 'en'];
      let indexedCount = 0;

      for (const lang of supportedLanguages) {
        const hasContent = this.hasPodcastContentForLanguage(podcast, lang);

        if (hasContent) {
          const searchRecord = this.createPodcastSearchRecord(podcast, lang);
          await this.searchRepository.insertSearchRecord(searchRecord);
          indexedCount++;
        }
      }

      this.logger.log(
        `Indexed podcast ${podcastId} in ${indexedCount} language(s)`,
      );
      return true;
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
    options: {
      kind?: 'episode' | 'podcast';
      lang?: string;
      podcastId?: string;
      limit?: number;
      offset?: number;
    } = {},
  ): Promise<{ results: SearchResult[]; total: number }> {
    try {
      return await this.searchRepository.searchContent(query, options);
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
    options: {
      kind?: 'episode' | 'podcast';
      podcastId?: string;
      limit?: number;
      offset?: number;
    } = {},
  ): Promise<{ results: SearchResult[]; total: number }> {
    try {
      return await this.searchRepository.searchMultilingual(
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
      return await this.searchRepository.getSuggestions(query, lang, limit);
    } catch (error) {
      this.logger.error('Error getting suggestions:', error);
      return [];
    }
  }

  // Private helper methods

  private hasContentForLanguage(episode: any, language: string): boolean {
    const fields = [
      episode.title,
      episode.summary,
      episode.description,
      episode.transcript,
    ];

    return fields.some((field) => {
      if (!field) return false;
      if (typeof field === 'object' && field[language]) {
        const content = field[language];
        return content && content.trim().length > 0;
      }
      return false;
    });
  }

  private hasPodcastContentForLanguage(
    podcast: any,
    language: string,
  ): boolean {
    const fields = [podcast.title, podcast.description];

    return fields.some((field) => {
      if (!field) return false;
      if (typeof field === 'object' && field[language]) {
        const content = field[language];
        return content && content.trim().length > 0;
      }
      return false;
    });
  }

  private createEpisodeSearchRecord(
    episode: any,
    lang: string,
  ): Omit<SearchIndexRecord, 'id' | 'createdAt' | 'updatedAt'> {
    const extractText = (jsonField: any, language: string): string => {
      if (!jsonField) return '';
      if (typeof jsonField === 'object' && jsonField[language]) {
        return jsonField[language] || '';
      }
      return '';
    };

    return {
      docId: episode.id,
      kind: 'episode',
      lang,
      titleText: extractText(episode.title, lang),
      bodyText: [
        extractText(episode.summary, lang),
        extractText(episode.description, lang),
      ]
        .filter(Boolean)
        .join(' '),
      extraText: extractText(episode.transcript, lang),
      podcastId: episode.podcastId,
      publishAt: episode.publishAt,
      status: episode.status,
    };
  }

  private createPodcastSearchRecord(
    podcast: any,
    lang: string,
  ): Omit<SearchIndexRecord, 'id' | 'createdAt' | 'updatedAt'> {
    const extractText = (jsonField: any, language: string): string => {
      if (!jsonField) return '';
      if (typeof jsonField === 'object' && jsonField[language]) {
        return jsonField[language] || '';
      }
      return '';
    };

    return {
      docId: podcast.id,
      kind: 'podcast',
      lang,
      titleText: extractText(podcast.title, lang),
      bodyText: extractText(podcast.description, lang),
      extraText: podcast.category,
      podcastId: podcast.id,
      status: 'published',
    };
  }
}
