import { BaseRepository } from '@thmanya/backend-core';

export interface SeasonEntity {
  id: string;
  number: number;
  podcastId: string;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    episodes: number;
  };
}

export interface CreateSeasonData {
  number: number;
  podcastId: string;
}

export interface UpdateSeasonData {
  number?: number;
}

export interface SeasonRepository
  extends BaseRepository<SeasonEntity, CreateSeasonData, UpdateSeasonData> {
  findByPodcastId(podcastId: string): Promise<SeasonEntity[]>;
  findByPodcastIdAndNumber(
    podcastId: string,
    number: number,
  ): Promise<SeasonEntity | null>;
  findByPodcastIdAndSeasonId(
    podcastId: string,
    seasonId: string,
  ): Promise<SeasonEntity | null>;
}
