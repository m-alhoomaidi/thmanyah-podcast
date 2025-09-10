import { Injectable, Logger } from '@nestjs/common';
import {
  CmsClient,
  CmsEpisode,
  CmsPodcast,
  CmsSearchResult,
} from '@thmanya/backend-core';

@Injectable()
export class CmsService {
  private readonly logger = new Logger(CmsService.name);

  constructor(private readonly cmsClient: CmsClient) {}

  /**
   * Get full episode data from CMS
   */
  async getEpisode(id: string): Promise<CmsEpisode | null> {
    try {
      this.logger.debug(`Fetching episode ${id} from CMS`);
      return await this.cmsClient.getEpisode(id);
    } catch (error) {
      this.logger.error(`Failed to fetch episode ${id} from CMS:`, error);
      return null;
    }
  }

  /**
   * Get full podcast data from CMS
   */
  async getPodcast(id: string): Promise<CmsPodcast | null> {
    try {
      this.logger.debug(`Fetching podcast ${id} from CMS`);
      return await this.cmsClient.getPodcast(id);
    } catch (error) {
      this.logger.error(`Failed to fetch podcast ${id} from CMS:`, error);
      return null;
    }
  }

  /**
   * Get multiple episodes from CMS
   */
  async getEpisodes(ids: string[]): Promise<CmsEpisode[]> {
    try {
      if (!ids || ids.length === 0) return [];

      this.logger.debug(`Fetching ${ids.length} episodes from CMS`);
      return await this.cmsClient.getEpisodes(ids);
    } catch (error) {
      this.logger.error(`Failed to fetch episodes from CMS:`, error);
      return [];
    }
  }

  /**
   * Get multiple podcasts from CMS
   */
  async getPodcasts(ids: string[]): Promise<CmsPodcast[]> {
    try {
      if (!ids || ids.length === 0) return [];

      this.logger.debug(`Fetching ${ids.length} podcasts from CMS`);
      return await this.cmsClient.getPodcasts(ids);
    } catch (error) {
      this.logger.error(`Failed to fetch podcasts from CMS:`, error);
      return [];
    }
  }

  /**
   * Search episodes in CMS
   */
  async searchEpisodes(params: {
    q?: string;
    lang?: string;
    page?: number;
    limit?: number;
    status?: string;
    podcastId?: string;
  }): Promise<CmsSearchResult> {
    try {
      this.logger.debug(`Searching episodes in CMS:`, params);
      return await this.cmsClient.searchEpisodes(params);
    } catch (error) {
      this.logger.error(`Failed to search episodes in CMS:`, error);
      return {
        episodes: [],
        podcasts: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };
    }
  }

  /**
   * Search podcasts in CMS
   */
  async searchPodcasts(params: {
    q?: string;
    lang?: string;
    page?: number;
    limit?: number;
    category?: string;
    language?: string;
  }): Promise<CmsSearchResult> {
    try {
      this.logger.debug(`Searching podcasts in CMS:`, params);
      return await this.cmsClient.searchPodcasts(params);
    } catch (error) {
      this.logger.error(`Failed to search podcasts in CMS:`, error);
      return {
        episodes: [],
        podcasts: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };
    }
  }

  /**
   * Multilingual search in CMS
   */
  async searchMultilingual(params: {
    q: string;
    preferredLang?: string;
    page?: number;
    limit?: number;
  }): Promise<CmsSearchResult> {
    try {
      this.logger.debug(`Multilingual search in CMS:`, params);
      return await this.cmsClient.searchMultilingual(params);
    } catch (error) {
      this.logger.error(`Failed to search multilingual in CMS:`, error);
      return {
        episodes: [],
        podcasts: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };
    }
  }

  /**
   * Health check for CMS
   */
  async healthCheck(): Promise<{ status: string; timestamp: string } | null> {
    try {
      return await this.cmsClient.healthCheck();
    } catch (error) {
      this.logger.error(`CMS health check failed:`, error);
      return null;
    }
  }
}
