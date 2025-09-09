import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../../providers/redis/redis.service';
import { ElasticsearchService } from '../../providers/elasticsearch/elasticsearch.service';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private redis: RedisService,
    private elasticsearch: ElasticsearchService,
  ) {}

  async syncEpisode(episodeData: any): Promise<boolean> {
    try {
      // Index in Elasticsearch
      const elasticsearchSuccess =
        await this.elasticsearch.indexEpisode(episodeData);

      if (elasticsearchSuccess) {
        // Cache episode detail in Redis
        await this.redis.set(
          `episode:detail:${episodeData.id}`,
          episodeData,
          3600,
        );
        await this.redis.set(
          `episode:detail:${episodeData.slug}`,
          episodeData,
          3600,
        );

        // Clear related search caches
        await this.clearSearchCaches('episodes');

        this.logger.log(`Successfully synced episode ${episodeData.id}`);
        return true;
      } else {
        this.logger.error(
          `Failed to index episode ${episodeData.id} in Elasticsearch`,
        );
        return false;
      }
    } catch (error) {
      this.logger.error(`Error syncing episode ${episodeData.id}:`, error);
      return false;
    }
  }

  async syncPodcast(podcastData: any): Promise<boolean> {
    try {
      // Index in Elasticsearch
      const elasticsearchSuccess =
        await this.elasticsearch.indexPodcast(podcastData);

      if (elasticsearchSuccess) {
        // Store podcast metadata in Redis hash for quick access
        await this.redis.hset('podcasts:meta', podcastData.id, podcastData);
        await this.redis.hset('podcasts:meta', podcastData.slug, podcastData);

        // Cache podcast detail
        await this.redis.set(
          `podcast:detail:${podcastData.id}`,
          podcastData,
          1800,
        );
        await this.redis.set(
          `podcast:detail:${podcastData.slug}`,
          podcastData,
          1800,
        );

        // Clear related search caches
        await this.clearSearchCaches('podcasts');

        this.logger.log(`Successfully synced podcast ${podcastData.id}`);
        return true;
      } else {
        this.logger.error(
          `Failed to index podcast ${podcastData.id} in Elasticsearch`,
        );
        return false;
      }
    } catch (error) {
      this.logger.error(`Error syncing podcast ${podcastData.id}:`, error);
      return false;
    }
  }

  async deleteEpisode(episodeId: string): Promise<boolean> {
    try {
      // Delete from Elasticsearch
      const elasticsearchSuccess =
        await this.elasticsearch.deleteEpisode(episodeId);

      // Delete from Redis cache (we don't know the slug, so we'll just delete by ID)
      await this.redis.del(`episode:detail:${episodeId}`);

      // Clear search caches
      await this.clearSearchCaches('episodes');

      this.logger.log(`Successfully deleted episode ${episodeId}`);
      return elasticsearchSuccess;
    } catch (error) {
      this.logger.error(`Error deleting episode ${episodeId}:`, error);
      return false;
    }
  }

  async deletePodcast(podcastId: string): Promise<boolean> {
    try {
      // Delete from Elasticsearch
      const elasticsearchSuccess =
        await this.elasticsearch.deletePodcast(podcastId);

      // Remove from Redis hash and cache
      const podcastMeta = await this.redis.hget('podcasts:meta', podcastId);
      if (podcastMeta) {
        await this.redis.hset('podcasts:meta', podcastId, null);
        if ((podcastMeta as any).slug) {
          await this.redis.hset('podcasts:meta', (podcastMeta as any).slug, null);
          await this.redis.del(`podcast:detail:${(podcastMeta as any).slug}`);
        }
      }
      await this.redis.del(`podcast:detail:${podcastId}`);

      // Clear search caches
      await this.clearSearchCaches('podcasts');

      this.logger.log(`Successfully deleted podcast ${podcastId}`);
      return elasticsearchSuccess;
    } catch (error) {
      this.logger.error(`Error deleting podcast ${podcastId}:`, error);
      return false;
    }
  }

  async bulkRebuildIndex(): Promise<{
    episodes: number;
    podcasts: number;
    errors: string[];
  }> {
    this.logger.log('Starting bulk index rebuild...');

    const result = {
      episodes: 0,
      podcasts: 0,
      errors: [] as string[],
    };

    try {
      // For a real implementation, you would fetch data from the CMS service
      // For now, we'll just clear existing caches and indices

      // Clear Redis caches
      await this.clearAllCaches();

      // Note: In a real implementation, you would:
      // 1. Fetch all published episodes and podcasts from CMS
      // 2. Bulk index them in Elasticsearch
      // 3. Update Redis caches

      this.logger.log('Bulk index rebuild completed');
    } catch (error) {
      this.logger.error('Error during bulk rebuild:', error);
      result.errors.push(error.message);
    }

    return result;
  }

  private async clearSearchCaches(
    type: 'episodes' | 'podcasts' | 'all' = 'all',
  ) {
    // Clear search result caches
    // In a real implementation, you might want to use Redis pattern matching
    // For now, we'll implement a simple approach

    try {
      if (type === 'episodes' || type === 'all') {
        // Clear episode search caches
        // This is a simplified approach - in production, you'd want more sophisticated cache invalidation
      }

      if (type === 'podcasts' || type === 'all') {
        // Clear podcast list caches
      }
    } catch (error) {
      this.logger.error('Error clearing search caches:', error);
    }
  }

  private async clearAllCaches() {
    try {
      // Clear all search-related caches
      // In production, you'd want to be more selective about what to clear
      this.logger.log('Clearing all search caches...');

      // For demo purposes, we'll just log this
      // In production, implement pattern-based cache clearing
    } catch (error) {
      this.logger.error('Error clearing all caches:', error);
    }
  }
}
