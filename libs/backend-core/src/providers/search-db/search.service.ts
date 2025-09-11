import { Injectable, Logger } from "@nestjs/common";
import { PgSearchRepository } from "./repositories/pg-search.repository";
import {
  SearchOptions,
  SearchResponse,
  SearchIndexRecord,
} from "./types/search.types";
import {
  EpisodePayload,
  PodcastPayload,
  LocalizedText,
} from "./types/payloads";

type SearchParams = { q: string; page: number; limit: number };

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(private searchRepository: PgSearchRepository) {}

  async search({ q, page, limit }: SearchParams) {
    const offset = (page - 1) * limit;

    try {
      const response = await this.searchRepository.searchContent(q, {
        limit,
        offset,
      });

      return {
        total: response.total,
        items: response.results.map((r) => ({
          id: r.id,
          docId: r.docId,
          type: r.kind,
          language: r.lang,
          title: r.titleText,
          bodyText: r.bodyText,
          podcastId: r.podcastId,
          publishedAt: r.publishAt,
          score: r.rank,
        })),
      };
    } catch (error) {
      this.logger.error("Error in search:", error);
      return { total: 0, items: [] };
    }
  }

  async searchContent(
    query: string,
    options: SearchOptions = {}
  ): Promise<SearchResponse> {
    try {
      return await this.searchRepository.searchContent(query, options);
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
    try {
      return await this.searchRepository.searchMultilingual(
        query,
        preferredLang,
        options
      );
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
      return await this.searchRepository.getSuggestions(query, lang, limit);
    } catch (error) {
      this.logger.error("Error getting suggestions:", error);
      return [];
    }
  }

  async getRecordsByDocId(docId: string, kind?: string) {
    try {
      return await this.searchRepository.getRecordsByDocId(docId, kind);
    } catch (error) {
      this.logger.error("Error getting records by doc ID:", error);
      return [];
    }
  }

  async countRecords(options: SearchOptions = {}): Promise<number> {
    try {
      return await this.searchRepository.countRecords(options);
    } catch (error) {
      this.logger.error("Error counting records:", error);
      return 0;
    }
  }

  async indexEpisode(episode: EpisodePayload): Promise<boolean> {
    try {
      await this.searchRepository.removeRecordsByDocId(episode.id, "episode");

      const supportedLanguages = ["ar", "en"];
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
        `Indexed episode ${episode.id} in ${indexedCount} language(s)`
      );
      return true;
    } catch (error) {
      this.logger.error(`Error indexing episode ${episode.id}:`, error);
      return false;
    }
  }

  async indexPodcast(podcast: PodcastPayload): Promise<boolean> {
    try {
      if (podcast.deletedAt) {
        await this.searchRepository.removeRecordsByDocId(podcast.id, "podcast");
        return true;
      }

      await this.searchRepository.removeRecordsByDocId(podcast.id, "podcast");

      const supportedLanguages = ["ar", "en"];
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
        `Indexed podcast ${podcast.id} in ${indexedCount} language(s)`
      );
      return true;
    } catch (error) {
      this.logger.error(`Error indexing podcast ${podcast.id}:`, error);
      return false;
    }
  }

  async removeEpisode(episodeId: string): Promise<void> {
    await this.searchRepository.removeRecordsByDocId(episodeId, "episode");
  }

  async removePodcast(podcastId: string): Promise<void> {
    await this.searchRepository.removeRecordsByPodcastId(podcastId);
  }

  private hasContentForLanguage(
    episode: EpisodePayload,
    language: string
  ): boolean {
    const fields = [
      episode.title,
      episode.summary,
      episode.description,
      episode.transcript,
    ];

    return fields.some((field) => {
      if (!field) return false;
      if (typeof field === "object" && field[language]) {
        const content = field[language];
        return content && content.trim().length > 0;
      }
      return false;
    });
  }

  private hasPodcastContentForLanguage(
    podcast: PodcastPayload,
    language: string
  ): boolean {
    const fields = [podcast.title, podcast.description];

    return fields.some((field) => {
      if (!field) return false;
      if (typeof field === "object" && field[language]) {
        const content = field[language];
        return content && content.trim().length > 0;
      }
      return false;
    });
  }

  private createEpisodeSearchRecord(
    episode: EpisodePayload,
    lang: string
  ): Omit<SearchIndexRecord, "id" | "createdAt" | "updatedAt"> {
    const extractText = (
      jsonField: LocalizedText | undefined,
      language: string
    ): string => {
      if (!jsonField) return "";
      if (typeof jsonField === "object" && jsonField[language]) {
        return jsonField[language] || "";
      }
      return "";
    };

    return {
      docId: episode.id,
      kind: "episode",
      lang,
      titleText: extractText(episode.title, lang),
      bodyText: [
        extractText(episode.summary, lang),
        extractText(episode.description, lang),
      ]
        .filter(Boolean)
        .join(" "),
      extraText: extractText(episode.transcript, lang),
      podcastId: episode.podcastId,
      publishAt: episode.publishAt ? new Date(episode.publishAt) : undefined,
      status: episode.status,
    };
  }

  private createPodcastSearchRecord(
    podcast: PodcastPayload,
    lang: string
  ): Omit<SearchIndexRecord, "id" | "createdAt" | "updatedAt"> {
    const extractText = (
      jsonField: LocalizedText | undefined,
      language: string
    ): string => {
      if (!jsonField) return "";
      if (typeof jsonField === "object" && jsonField[language]) {
        return jsonField[language] || "";
      }
      return "";
    };

    return {
      docId: podcast.id,
      kind: "podcast",
      lang,
      titleText: extractText(podcast.title, lang),
      bodyText: extractText(podcast.description, lang),
      extraText: podcast.category || undefined,
      podcastId: podcast.id,
      status: podcast.status || "published",
    };
  }
}
