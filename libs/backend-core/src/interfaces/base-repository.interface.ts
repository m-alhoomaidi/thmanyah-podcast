export interface BaseRepository<T, CreateDTO, UpdateDTO> {
  create(data: CreateDTO): Promise<T>;
  findById(id: string, includeDeleted?: boolean): Promise<T | null>;
  findAll(options?: {
    page?: number;
    limit?: number;
    where?: any;
    include?: any;
    orderBy?: any;
    includeDeleted?: boolean;
  }): Promise<{
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  update(id: string, data: UpdateDTO): Promise<T>;
  delete(id: string): Promise<void>; // Soft delete
  hardDelete?(id: string): Promise<void>; // Actual deletion (optional)
  restore?(id: string): Promise<T>; // Restore soft deleted record
  findBySlug?(slug: string, includeDeleted?: boolean): Promise<T | null>;
  count(where?: any, includeDeleted?: boolean): Promise<number>;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  skip?: number;
}

// export interface SearchOptions {
//   search?: string;
//   filters?: Record<string, any>;
// }

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}
