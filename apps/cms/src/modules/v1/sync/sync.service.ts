import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  private readonly discoveryServiceUrl: string;

  constructor(private configService: ConfigService) {
    this.discoveryServiceUrl = this.configService.get('DISCOVERY_SERVICE_URL', 'http://localhost:3001');
  }

  async syncEpisodeToDiscovery(episodeData: any): Promise<boolean> {
    try {
      // Transform episode data for Elasticsearch format
      const elasticsearchDocument = {
        id: episodeData.id,
        title: episodeData.title,
        slug: episodeData.slug,
        summary: episodeData.summary,
        description: episodeData.description,
        transcript: episodeData.transcript,
        publishAt: episodeData.publishAt?.toISOString(),
        durationSec: episodeData.durationSec,
        status: episodeData.status,
        thumbKey: episodeData.thumbKey,
        mediaKey: episodeData.mediaKey,
        captionsKey: episodeData.captionsKey,
        metadata: episodeData.metadata,
        podcast: episodeData.podcast ? {
          id: episodeData.podcast.id,
          title: episodeData.podcast.title,
          slug: episodeData.podcast.slug,
          category: episodeData.podcast.category,
          language: episodeData.podcast.language,
          coverKey: episodeData.podcast.coverKey,
        } : null,
        season: episodeData.season ? {
          id: episodeData.season.id,
          number: episodeData.season.number,
        } : null,
        people: episodeData.people?.map((ep: any) => ({
          id: ep.person.id,
          name: ep.person.name,
          role: ep.role || ep.person.role,
          avatarKey: ep.person.avatarKey,
        })) || [],
        tags: episodeData.tags?.map((et: any) => ({
          id: et.tag.id,
          name: et.tag.name,
        })) || [],
        createdAt: episodeData.createdAt?.toISOString(),
        updatedAt: episodeData.updatedAt?.toISOString(),
      };

      // Send to Discovery service
      const response = await axios.post(
        `${this.discoveryServiceUrl}/internal/sync/episode`,
        elasticsearchDocument,
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Internal-Service': 'cms',
          },
          timeout: 10000,
        }
      );

      if (response.status === 200) {
        this.logger.log(`Successfully synced episode ${episodeData.id} to Discovery service`);
        return true;
      } else {
        this.logger.error(`Failed to sync episode ${episodeData.id}: ${response.status}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`Error syncing episode ${episodeData.id} to Discovery service:`, error.message);
      return false;
    }
  }

  async syncPodcastToDiscovery(podcastData: any): Promise<boolean> {
    try {
      // Transform podcast data for Elasticsearch format
      const elasticsearchDocument = {
        id: podcastData.id,
        title: podcastData.title,
        slug: podcastData.slug,
        description: podcastData.description,
        category: podcastData.category,
        language: podcastData.language,
        coverKey: podcastData.coverKey,
        episodeCount: podcastData._count?.episodes || 0,
        totalDuration: podcastData.episodes?.reduce((sum: number, ep: any) => sum + (ep.durationSec || 0), 0) || 0,
        latestEpisodeDate: podcastData.episodes?.[0]?.publishAt?.toISOString(),
        seasons: podcastData.seasons?.map((season: any) => ({
          id: season.id,
          number: season.number,
          episodeCount: season._count?.episodes || 0,
        })) || [],
        createdAt: podcastData.createdAt?.toISOString(),
        updatedAt: podcastData.updatedAt?.toISOString(),
      };

      // Send to Discovery service
      const response = await axios.post(
        `${this.discoveryServiceUrl}/internal/sync/podcast`,
        elasticsearchDocument,
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Internal-Service': 'cms',
          },
          timeout: 10000,
        }
      );

      if (response.status === 200) {
        this.logger.log(`Successfully synced podcast ${podcastData.id} to Discovery service`);
        return true;
      } else {
        this.logger.error(`Failed to sync podcast ${podcastData.id}: ${response.status}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`Error syncing podcast ${podcastData.id} to Discovery service:`, error.message);
      return false;
    }
  }

  async deleteEpisodeFromDiscovery(episodeId: string): Promise<boolean> {
    try {
      const response = await axios.delete(
        `${this.discoveryServiceUrl}/internal/sync/episode/${episodeId}`,
        {
          headers: {
            'X-Internal-Service': 'cms',
          },
          timeout: 10000,
        }
      );

      if (response.status === 200) {
        this.logger.log(`Successfully deleted episode ${episodeId} from Discovery service`);
        return true;
      } else {
        this.logger.error(`Failed to delete episode ${episodeId}: ${response.status}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`Error deleting episode ${episodeId} from Discovery service:`, error.message);
      return false;
    }
  }

  async deletePodcastFromDiscovery(podcastId: string): Promise<boolean> {
    try {
      const response = await axios.delete(
        `${this.discoveryServiceUrl}/internal/sync/podcast/${podcastId}`,
        {
          headers: {
            'X-Internal-Service': 'cms',
          },
          timeout: 10000,
        }
      );

      if (response.status === 200) {
        this.logger.log(`Successfully deleted podcast ${podcastId} from Discovery service`);
        return true;
      } else {
        this.logger.error(`Failed to delete podcast ${podcastId}: ${response.status}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`Error deleting podcast ${podcastId} from Discovery service:`, error.message);
      return false;
    }
  }

  async bulkSyncToDiscovery(): Promise<{ episodes: number; podcasts: number; errors: string[] }> {
    // This method can be used for initial data sync or rebuilding the search index
    this.logger.log('Starting bulk sync to Discovery service...');
    
    const errors: string[] = [];
    let episodeCount = 0;
    let podcastCount = 0;

    try {
      const response = await axios.post(
        `${this.discoveryServiceUrl}/internal/sync/bulk-rebuild`,
        {},
        {
          headers: {
            'X-Internal-Service': 'cms',
          },
          timeout: 300000, // 5 minutes for bulk operations
        }
      );

      if (response.status === 200) {
        const result = response.data;
        episodeCount = result.episodes || 0;
        podcastCount = result.podcasts || 0;
        this.logger.log(`Bulk sync completed: ${episodeCount} episodes, ${podcastCount} podcasts`);
      } else {
        errors.push(`Bulk sync failed with status: ${response.status}`);
      }
    } catch (error) {
      errors.push(`Bulk sync error: ${error.message}`);
      this.logger.error('Bulk sync to Discovery service failed:', error.message);
    }

    return { episodes: episodeCount, podcasts: podcastCount, errors };
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.discoveryServiceUrl}/health`, {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      this.logger.error('Discovery service health check failed:', error.message);
      return false;
    }
  }
}

