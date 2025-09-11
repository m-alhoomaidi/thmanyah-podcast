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
