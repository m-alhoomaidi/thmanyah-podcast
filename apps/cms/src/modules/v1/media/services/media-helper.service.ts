import { Injectable } from '@nestjs/common';
import { MediaSourceType } from '../dto/media.dto';

@Injectable()
export class MediaHelperService {
  /**
   * Validates that the episode data is consistent based on media source type
   */
  validateEpisodeMedia(episodeData: any): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    const { mediaSourceType } = episodeData;

    switch (mediaSourceType) {
      case MediaSourceType.INTERNAL:
        // For internal media, we need at least one MinIO key
        if (
          !episodeData.thumbKey &&
          !episodeData.mediaKey &&
          !episodeData.captionsKey
        ) {
          errors.push(
            'Internal media episodes must have at least one MinIO key (thumbKey, mediaKey, or captionsKey)',
          );
        }
        // External URLs should not be provided for internal media
        if (
          episodeData.externalUrl ||
          episodeData.thumbnailUrl ||
          episodeData.captionsUrl
        ) {
          errors.push('Internal media episodes should not have external URLs');
        }
        break;

      case MediaSourceType.YOUTUBE:
        // YouTube episodes must have external URL
        if (!episodeData.externalUrl) {
          errors.push('YouTube episodes must have an externalUrl');
        } else if (!this.isValidYouTubeUrl(episodeData.externalUrl)) {
          errors.push('Invalid YouTube URL format');
        }
        break;

      case MediaSourceType.SPOTIFY:
        if (!episodeData.externalUrl) {
          errors.push('Spotify episodes must have an externalUrl');
        } else if (!this.isValidSpotifyUrl(episodeData.externalUrl)) {
          errors.push('Invalid Spotify URL format');
        }
        break;

      case MediaSourceType.APPLE_PODCASTS:
      case MediaSourceType.GOOGLE_PODCASTS:
      case MediaSourceType.SOUNDCLOUD:
      case MediaSourceType.EXTERNAL_URL:
        if (!episodeData.externalUrl) {
          errors.push(`${mediaSourceType} episodes must have an externalUrl`);
        }
        break;

      default:
        errors.push('Invalid media source type');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Extracts metadata from external URLs
   */
  async extractExternalMetadata(
    url: string,
    sourceType: MediaSourceType,
  ): Promise<any> {
    try {
      switch (sourceType) {
        case MediaSourceType.YOUTUBE:
          return await this.extractYouTubeMetadata(url);
        case MediaSourceType.SPOTIFY:
          return await this.extractSpotifyMetadata(url);
        default:
          return null;
      }
    } catch (error) {
      console.error(`Failed to extract metadata from ${url}:`, error);
      return null;
    }
  }

  /**
   * Gets the appropriate media URL for playback
   */
  getMediaUrl(episode: any, baseMinioUrl: string = ''): string {
    switch (episode.mediaSourceType) {
      case MediaSourceType.INTERNAL:
        return episode.mediaKey ? `${baseMinioUrl}/${episode.mediaKey}` : '';
      default:
        return episode.externalUrl || '';
    }
  }

  /**
   * Gets the appropriate thumbnail URL
   */
  getThumbnailUrl(episode: any, baseMinioUrl: string = ''): string {
    switch (episode.mediaSourceType) {
      case MediaSourceType.INTERNAL:
        return episode.thumbKey ? `${baseMinioUrl}/${episode.thumbKey}` : '';
      default:
        return episode.thumbnailUrl || '';
    }
  }

  /**
   * Gets the appropriate captions URL
   */
  getCaptionsUrl(episode: any, baseMinioUrl: string = ''): string {
    switch (episode.mediaSourceType) {
      case MediaSourceType.INTERNAL:
        return episode.captionsKey
          ? `${baseMinioUrl}/${episode.captionsKey}`
          : '';
      default:
        return episode.captionsUrl || '';
    }
  }

  // URL Validation Methods
  private isValidYouTubeUrl(url: string): boolean {
    const youtubeRegex =
      /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]+/;
    return youtubeRegex.test(url);
  }

  private isValidSpotifyUrl(url: string): boolean {
    const spotifyRegex = /^https:\/\/open\.spotify\.com\/(episode|show)\/[\w]+/;
    return spotifyRegex.test(url);
  }

  // Metadata Extraction Methods (Placeholder - would integrate with actual APIs)
  private async extractYouTubeMetadata(url: string): Promise<any> {
    // In a real implementation, you would use YouTube Data API
    const videoId = this.extractYouTubeVideoId(url);

    return {
      videoId,
      platform: 'youtube',
      extractedAt: new Date().toISOString(),
      // thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      // title: 'Would be fetched from API',
      // duration: 'Would be fetched from API',
      // views: 'Would be fetched from API',
    };
  }

  private async extractSpotifyMetadata(url: string): Promise<any> {
    // In a real implementation, you would use Spotify Web API
    const episodeId = this.extractSpotifyEpisodeId(url);

    return {
      episodeId,
      platform: 'spotify',
      extractedAt: new Date().toISOString(),
      // Other metadata would be fetched from Spotify API
    };
  }

  private extractYouTubeVideoId(url: string): string | null {
    const match = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    );
    return match ? match[1] : null;
  }

  private extractSpotifyEpisodeId(url: string): string | null {
    const match = url.match(/spotify\.com\/episode\/([^?]+)/);
    return match ? match[1] : null;
  }

  /**
   * Determines if an episode needs metadata refresh
   */
  shouldRefreshMetadata(episode: any): boolean {
    if (episode.mediaSourceType === MediaSourceType.INTERNAL) {
      return false;
    }

    // Refresh if no platform metadata or if it's old
    if (!episode.platformMetadata?.extractedAt) {
      return true;
    }

    const extractedAt = new Date(episode.platformMetadata.extractedAt);
    const daysSinceExtraction =
      (Date.now() - extractedAt.getTime()) / (1000 * 60 * 60 * 24);

    // Refresh if older than 7 days
    return daysSinceExtraction > 7;
  }

  /**
   * Creates a unified media response for API consumers
   */
  formatMediaResponse(episode: any, baseMinioUrl: string = ''): any {
    return {
      id: episode.id,
      title: episode.title,
      mediaSourceType: episode.mediaSourceType,
      mediaUrl: this.getMediaUrl(episode, baseMinioUrl),
      thumbnailUrl: this.getThumbnailUrl(episode, baseMinioUrl),
      captionsUrl: this.getCaptionsUrl(episode, baseMinioUrl),
      duration: episode.durationSec,
      externalId: episode.externalId,
      platformMetadata: episode.platformMetadata,
      isExternal: episode.mediaSourceType !== MediaSourceType.INTERNAL,
    };
  }
}
