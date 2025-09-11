import { BaseRepository } from '@thmanya/backend-core';

export interface PersonEntity {
  id: string;
  name: any; // JSON for multilingual
  role?: string | null;
  bio?: any; // JSON for multilingual
  avatarUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
  episodes?: any[];
  _count?: {
    episodes?: number;
  };
}

export interface CreatePersonData {
  name: any;
  role?: string;
  bio?: any;
  avatarUrl?: string;
}

export interface UpdatePersonData {
  name?: any;
  role?: string;
  bio?: any;
  avatarUrl?: string;
}

export interface PersonRepository
  extends BaseRepository<PersonEntity, CreatePersonData, UpdatePersonData> {
  findByRole(
    role: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: PersonEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  searchByName(
    searchTerm: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: PersonEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  findWithEpisodeCount(id: string): Promise<PersonEntity | null>;
}
