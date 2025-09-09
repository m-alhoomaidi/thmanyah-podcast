# Repository Pattern Implementation for Search

## ✅ What We've Done

### 1. **Repository Interface** (`search.repository.interface.ts`)

- Defined clean interface for all search operations
- Separated concerns: indexing, searching, and utilities
- Type-safe with proper TypeScript interfaces

### 2. **Repository Implementation** (`search.repository.ts`)

- `PrismaSearchRepository` implements the interface
- All SQL queries are encapsulated in the repository
- Uses Prisma's `$queryRaw` and `$executeRaw` for complex operations

### 3. **Service Refactored** (`postgres-search.service.ts`)

- Service now uses repository instead of direct Prisma calls
- Focuses on business logic and data transformation
- Clean separation of concerns

### 4. **Dependency Injection**

- Added `SEARCH_REPOSITORY` token to repository constants
- Proper DI setup in search module
- Repository is injectable and testable

## 🏗️ Architecture

```
SearchController
       ↓
PostgresSearchService  ← Business Logic & Data Transformation
       ↓
SearchRepository       ← Data Access Layer (Prisma + Raw SQL)
       ↓
PostgreSQL Database    ← search_index table with tsvector
```

## 🎯 Benefits

### ✅ **Repository Pattern Benefits**

- **Testability**: Easy to mock repository for unit tests
- **Separation of Concerns**: Service focuses on business logic
- **Consistency**: Follows same pattern as other repositories
- **Maintainability**: SQL queries organized in one place

### ✅ **Clean Architecture**

- **Interface**: Defines contract for search operations
- **Implementation**: Handles all database complexity
- **Service**: Manages data transformation and validation
- **Controller**: Handles HTTP requests and responses

## 📁 File Structure

```
src/modules/v1/search/
├── repositories/
│   ├── search.repository.interface.ts  ← Contract definition
│   └── search.repository.ts            ← Prisma implementation
├── postgres-search.service.ts          ← Business logic
├── search.service.ts                   ← Elasticsearch service
├── search.controller.ts                ← HTTP endpoints
└── search.module.ts                    ← Module configuration
```

## 🔧 Usage Example

### In a Service (e.g., Episodes Service)

```typescript
import { PostgresSearchService } from '../search/postgres-search.service';

@Injectable()
export class EpisodesService {
  constructor(
    private searchService: PostgresSearchService,
    // ... other dependencies
  ) {}

  async createEpisode(data: CreateEpisodeDto) {
    const episode = await this.episodeRepository.create(data);

    // Index in search if published
    if (episode.status === 'PUBLISHED') {
      await this.searchService.indexEpisode(episode.id);
    }

    return episode;
  }
}
```

### Direct Repository Usage (if needed)

```typescript
import { SearchRepository } from './repositories/search.repository.interface';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Injectable()
export class CustomSearchService {
  constructor(
    @Inject(REPOSITORY_TOKENS.SEARCH_REPOSITORY)
    private searchRepository: SearchRepository,
  ) {}

  async customSearch(query: string) {
    return await this.searchRepository.searchContent(query, {
      kind: 'episode',
      lang: 'ar',
    });
  }
}
```

## 🧪 Testing Benefits

### Unit Testing the Service

```typescript
describe('PostgresSearchService', () => {
  let service: PostgresSearchService;
  let mockRepository: jest.Mocked<SearchRepository>;

  beforeEach(() => {
    const mockRepo = {
      searchContent: jest.fn(),
      insertSearchRecord: jest.fn(),
      // ... other methods
    };

    TestingModule.create({
      providers: [
        PostgresSearchService,
        { provide: REPOSITORY_TOKENS.SEARCH_REPOSITORY, useValue: mockRepo },
      ],
    });
  });

  it('should search content', async () => {
    mockRepository.searchContent.mockResolvedValue({
      results: [],
      total: 0,
    });

    const result = await service.searchContent('test');
    expect(result.total).toBe(0);
  });
});
```

### Unit Testing the Repository

```typescript
describe('PrismaSearchRepository', () => {
  let repository: PrismaSearchRepository;
  let mockPrisma: jest.Mocked<PrismaService>;

  // Test SQL queries independently
  it('should execute correct SQL for search', async () => {
    await repository.searchContent('test');

    expect(mockPrisma.$queryRaw).toHaveBeenCalledWith(
      expect.stringContaining('SELECT'),
    );
  });
});
```

## 🚀 Next Steps

1. **Setup Database**: Run `node scripts/setup-search.js`
2. **Test Endpoints**: Use the search controller endpoints
3. **Integrate**: Add search calls to your episode/podcast services
4. **Monitor**: Check logs for indexing operations

The repository pattern gives you a clean, testable, and maintainable search system! 🎉
