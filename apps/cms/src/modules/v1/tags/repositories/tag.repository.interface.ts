import { BaseRepository } from '@thmanya/backend-core';

export interface TagEntity {
  id: string;
  name: any; 
  createdAt: Date;
  updatedAt: Date;
  episodes?: any[];
  _count?: {
    episodes?: number;
  };
}

export interface CreateTagData {
  name: any;
}

export interface UpdateTagData {
  name?: any;
}

export interface TagRepository
  extends BaseRepository<TagEntity, CreateTagData, UpdateTagData> {
  findByName(name: string): Promise<TagEntity | null>;
  findByMultilingualName(nameObj: any): Promise<TagEntity | null>;
  searchByName(
    searchTerm: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: TagEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findWithEpisodeCount(id: string): Promise<TagEntity | null>;
  findPopularTags(limit?: number): Promise<TagEntity[]>;
}
