import { BaseRepository } from '@thmanya/backend-core';

export interface EpisodeEntity {
  id: string;
  title: any; // JSON for multilingual
  slug: string;
  status: string;
  publishAt?: Date | null;
  durationSec?: number | null;
  summary?: any; // JSON for multilingual
  description?: any; // JSON for multilingual
  metadata?: any;
  podcastId?: string | null;
  seasonId?: string | null;
  mediaSourceType: string;
  thumbKey?: string | null;
  mediaKey?: string | null;
  captionsKey?: string | null;
  externalUrl?: string | null;
  thumbnailUrl?: string | null;
  captionsUrl?: string | null;
  transcript?: string | null;
  externalId?: string | null;
  platformMetadata?: any;
  createdAt: Date;
  updatedAt: Date;
  podcast?: any;
  season?: any;
  people?: any[];
  tags?: any[];
}

export interface CreateEpisodeData {
  title: any;
  slug: string;
  status?: string;
  publishAt?: Date;
  durationSec?: number;
  summary?: any;
  description?: any;
  metadata?: any;
  podcastId?: string;
  seasonId?: string;
  mediaSourceType: string;
  thumbKey?: string;
  mediaKey?: string;
  captionsKey?: string;
  externalUrl?: string;
  thumbnailUrl?: string;
  captionsUrl?: string;
  transcript?: string;
  externalId?: string;
  platformMetadata?: any;
}

export interface UpdateEpisodeData {
  title?: any;
  status?: string;
  publishAt?: Date;
  durationSec?: number;
  summary?: any;
  description?: any;
  metadata?: any;
  podcastId?: string;
  seasonId?: string;
  mediaSourceType?: string;
  thumbKey?: string;
  mediaKey?: string;
  captionsKey?: string;
  externalUrl?: string;
  thumbnailUrl?: string;
  captionsUrl?: string;
  transcript?: string;
  externalId?: string;
  platformMetadata?: any;
}

export interface EpisodeSearchOptions {
  status?: string;
  podcastId?: string;
  seasonId?: string;
  mediaSourceType?: string;
  search?: string;
  publishedAfter?: Date;
  publishedBefore?: Date;
  minDuration?: number;
  maxDuration?: number;
}

export interface EpisodeRepository
  extends BaseRepository<EpisodeEntity, CreateEpisodeData, UpdateEpisodeData> {
  findBySlug(slug: string): Promise<EpisodeEntity | null>;
  findByPodcast(
    podcastId: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findBySeason(
    seasonId: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findByStatus(
    status: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  search(
    searchOptions: EpisodeSearchOptions,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findByExternalId(externalId: string): Promise<EpisodeEntity | null>;
  addPersonToEpisode(
    episodeId: string,
    personId: string,
    role?: string,
  ): Promise<void>;
  removePersonFromEpisode(episodeId: string, personId: string): Promise<void>;
  addTagToEpisode(episodeId: string, tagId: string): Promise<void>;
  removeTagFromEpisode(episodeId: string, tagId: string): Promise<void>;
}
