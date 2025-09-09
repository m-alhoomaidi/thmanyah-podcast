import { BaseRepository } from '@thmanya/backend-core';

export interface PodcastEntity {
  id: string;
  title: any; // JSON for multilingual
  slug: string;
  description?: any; // JSON for multilingual
  coverKey?: string | null;
  category?: string | null;
  language: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
  seasons?: any[];
  episodes?: any[];
  _count?: {
    episodes?: number;
    seasons?: number;
  };
}

export interface CreatePodcastData {
  title: any;
  slug: string;
  description?: any;
  coverKey?: string;
  category?: string;
  language?: string;
}

export interface UpdatePodcastData {
  title?: any;
  description?: any;
  coverKey?: string;
  category?: string;
  language?: string;
}

export interface PodcastRepository
  extends BaseRepository<PodcastEntity, CreatePodcastData, UpdatePodcastData> {
  findBySlug(
    slug: string,
    includeDeleted?: boolean,
  ): Promise<PodcastEntity | null>;
  findByCategory(
    category: string,
    options?: { page?: number; limit?: number; includeDeleted?: boolean },
  ): Promise<{
    data: PodcastEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findByLanguage(
    language: string,
    options?: { page?: number; limit?: number; includeDeleted?: boolean },
  ): Promise<{
    data: PodcastEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findWithEpisodeCount(
    id: string,
    includeDeleted?: boolean,
  ): Promise<PodcastEntity | null>;
}
