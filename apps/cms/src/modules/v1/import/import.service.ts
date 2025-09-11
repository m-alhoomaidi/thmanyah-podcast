import { Injectable, Logger } from '@nestjs/common';
import { LoggerProvider, PrismaService } from '@thmanya/backend-core';
import { MediaHelperService } from '../media/services/media-helper.service';
import { MediaSourceType } from '../episodes/dto/episode.dto';

interface ImportResult {
  success: boolean;
  episodeId?: string;
  error?: string;
}

@Injectable()
export class ImportService {
  constructor(
    private prisma: PrismaService,
    private mediaHelper: MediaHelperService,
    private readonly logger: LoggerProvider,
  ) {}

  /**
   * Import a single episode from external URL
   */
  async importFromUrl(
    url: string,
    podcastId: string,
    options: {
      seasonId?: string;
      overrideTitle?: string;
      overrideDescription?: string;
      autoPublish?: boolean;
    } = {},
  ): Promise<ImportResult> {
    try {
      // Determine source type from URL
      const sourceType = this.detectSourceType(url);

      // Extract metadata from external platform
      const metadata = await this.mediaHelper.extractExternalMetadata(
        url,
        sourceType,
      );
      if (!metadata) {
        return { success: false, error: 'Failed to extract metadata from URL' };
      }

      // Generate slug from title
      const title =
        options.overrideTitle || metadata.title || 'Imported Episode';
      const slug = this.generateSlug(title);

      // Check if episode already exists
      const existingEpisode = await this.prisma.episode.findFirst({
        where: {
          OR: [
            { slug },
            { externalId: metadata.videoId || metadata.episodeId },
          ],
        },
      });

      if (existingEpisode) {
        return { success: false, error: 'Episode already exists' };
      }

      // Create episode
      const episode = await this.prisma.episode.create({
        data: {
          title,
          slug,
          description: options.overrideDescription || metadata.description,
          podcastId,
          seasonId: options.seasonId,
          mediaSourceType: sourceType,
          externalUrl: url,
          externalId: metadata.videoId || metadata.episodeId,
          thumbnailUrl: metadata.thumbnailUrl,
          durationSec: metadata.duration,
          platformMetadata: metadata,
          status: options.autoPublish ? 'PUBLISHED' : 'DRAFT',
          publishAt: options.autoPublish ? new Date() : null,
        },
      });

      this.logger.log(
        `Successfully imported episode ${episode.id} from ${url}`,
      );
      return { success: true, episodeId: episode.id };
    } catch (error) {
      this.logger.error(`Failed to import from URL ${url}:`, error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Import multiple episodes from a playlist or channel
   */
  async importFromPlaylist(
    playlistUrl: string,
    podcastId: string,
    options: {
      seasonId?: string;
      maxEpisodes?: number;
      autoPublish?: boolean;
    } = {},
  ): Promise<{ imported: number; failed: number; errors: string[] }> {
    const result = { imported: 0, failed: 0, errors: [] as string[] };

    try {
      // In a real implementation, you would:
      // 1. Use YouTube Data API to get playlist items
      // 2. Use Spotify API to get show episodes
      // 3. Extract individual episode URLs

      const episodeUrls = await this.extractEpisodeUrls(playlistUrl);
      const maxEpisodes = options.maxEpisodes || 50;

      for (let i = 0; i < Math.min(episodeUrls.length, maxEpisodes); i++) {
        const episodeUrl = episodeUrls[i];
        const importResult = await this.importFromUrl(episodeUrl, podcastId, {
          seasonId: options.seasonId,
          autoPublish: options.autoPublish,
        });

        if (importResult.success) {
          result.imported++;
        } else {
          result.failed++;
          result.errors.push(`${episodeUrl}: ${importResult.error}`);
        }

        // Add delay to respect API rate limits
        await this.delay(1000);
      }
    } catch (error) {
      this.logger.error(
        `Failed to import from playlist ${playlistUrl}:`,
        error,
      );
      result.errors.push(`Playlist import error: ${error.message}`);
    }

    return result;
  }

  /**
   * Sync existing external episodes with latest metadata
   */
  async syncExternalEpisodes(
    podcastId?: string,
  ): Promise<{ synced: number; errors: string[] }> {
    const result = { synced: 0, errors: [] as string[] };

    try {
      // Find episodes that need metadata refresh
      const episodes = await this.prisma.episode.findMany({
        where: {
          podcastId,
          mediaSourceType: { not: MediaSourceType.INTERNAL },
          externalUrl: { not: null },
        },
      });

      for (const episode of episodes) {
        if (this.mediaHelper.shouldRefreshMetadata(episode)) {
          try {
            const updatedMetadata =
              await this.mediaHelper.extractExternalMetadata(
                episode.externalUrl!,
                episode.mediaSourceType as MediaSourceType,
              );

            if (updatedMetadata) {
              await this.prisma.episode.update({
                where: { id: episode.id },
                data: {
                  platformMetadata: updatedMetadata,
                  durationSec: updatedMetadata.duration || episode.durationSec,
                  thumbnailUrl:
                    updatedMetadata.thumbnailUrl || episode.thumbnailUrl,
                },
              });
              result.synced++;
            }
          } catch (error) {
            result.errors.push(`Episode ${episode.id}: ${error.message}`);
          }
        }
      }
    } catch (error) {
      this.logger.error('Failed to sync external episodes:', error);
      result.errors.push(`Sync error: ${error.message}`);
    }

    return result;
  }

  /**
   * Detect source type from URL
   */
  private detectSourceType(url: string): MediaSourceType {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return MediaSourceType.YOUTUBE;
    }
    if (url.includes('spotify.com')) {
      return MediaSourceType.SPOTIFY;
    }
    if (url.includes('podcasts.apple.com')) {
      return MediaSourceType.APPLE_PODCASTS;
    }
    if (url.includes('podcasts.google.com')) {
      return MediaSourceType.GOOGLE_PODCASTS;
    }
    if (url.includes('soundcloud.com')) {
      return MediaSourceType.SOUNDCLOUD;
    }
    return MediaSourceType.EXTERNAL_URL;
  }

  /**
   * Generate URL-safe slug from title
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/--+/g, '-') // Replace multiple hyphens with single
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  }

  /**
   * Extract individual episode URLs from playlist/channel
   * This is a placeholder - would integrate with actual APIs
   */
  private async extractEpisodeUrls(playlistUrl: string): Promise<string[]> {
    // Placeholder implementation
    // In reality, you would use:
    // - YouTube Data API for YouTube playlists
    // - Spotify Web API for Spotify shows
    // - RSS feeds for podcast feeds

    this.logger.log(`Extracting episodes from playlist: ${playlistUrl}`);

    // Return mock data for demonstration
    return [
      'https://www.youtube.com/watch?v=example1',
      'https://www.youtube.com/watch?v=example2',
    ];
  }

  /**
   * Add delay for rate limiting
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Get import statistics
   */
  async getImportStats(podcastId?: string): Promise<any> {
    const stats = await this.prisma.episode.groupBy({
      by: ['mediaSourceType'],
      where: podcastId ? { podcastId } : {},
      _count: true,
    });

    return {
      total: stats.reduce((sum, stat) => sum + stat._count, 0),
      bySource: stats.reduce(
        (acc, stat) => {
          acc[stat.mediaSourceType] = stat._count;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }
}
