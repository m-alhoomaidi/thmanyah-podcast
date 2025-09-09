# Zod Integration Guide

This document describes how Zod is integrated into the Podcast CMS for robust schema validation, type safety, and automatic API documentation generation.

## Overview

Zod is a TypeScript-first schema validation library that provides:

- Runtime validation
- Type inference
- Automatic OpenAPI/Swagger documentation
- Better error messages
- Composable and reusable schemas

## Architecture

### Schema Organization

```
src/
├── common/
│   ├── schemas/
│   │   └── base.schema.ts          # Common validation schemas
│   ├── pipes/
│   │   └── zod-validation.pipe.ts  # Custom validation pipes
│   └── config/
│       └── zod.config.ts           # Zod configuration
└── modules/
    └── v1/
        ├── auth/schemas/
        ├── podcasts/schemas/
        ├── episodes/schemas/
        └── media/schemas/
```

### Base Schemas

Located in `@common/schemas/base.schema.ts`, these provide reusable validation building blocks:

```typescript
// Common validations
export const CuidSchema = z.string().cuid();
export const EmailSchema = z.string().email();
export const SlugSchema = z.string().regex(/^[a-z0-9-]+$/);

// Multilingual content
export const MultilingualContentSchema = z.object({
  ar: z.string().min(1),
  en: z.string().min(1),
});

// Pagination
export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
```

## Module-Specific Schemas

### Podcast Schemas

```typescript
// Create podcast validation
export const CreatePodcastSchema = z.object({
  title: MultilingualContentSchema,
  slug: SlugSchema,
  description: OptionalMultilingualContentSchema.optional(),
  category: z.string().optional(),
  language: z.string().default('ar'),
});

// Generate DTO class
export class CreatePodcastDto extends createZodDto(CreatePodcastSchema) {}
```

### Episode Schemas

```typescript
// Episode with hybrid media support
export const CreateEpisodeSchema = z
  .object({
    title: MultilingualContentSchema,
    slug: SlugSchema,
    mediaSourceType: MediaSourceTypeSchema.default('INTERNAL'),
    // ... other fields
  })
  .refine(
    (data) => {
      if (data.mediaSourceType === 'INTERNAL') {
        return data.mediaKey; // Internal episodes must have mediaKey
      }
      return data.externalUrl; // External episodes must have externalUrl
    },
    {
      message:
        'Internal episodes must have mediaKey, external episodes must have externalUrl',
    },
  );
```

## Usage in Controllers

### With Zod DTOs

```typescript
@Controller('podcasts')
export class PodcastsController {
  @Post()
  @ApiOperation({ summary: 'Create new podcast' })
  @ApiResponse({ status: 201, type: PodcastResponseDto })
  async create(@Body() createPodcastDto: CreatePodcastDto) {
    // createPodcastDto is automatically validated and typed
    return this.podcastsService.create(createPodcastDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all podcasts' })
  @ApiResponse({ status: 200, type: PaginatedPodcastsResponseDto })
  async findAll(@Query() query: PodcastQueryDto) {
    // query parameters are validated and transformed
    return this.podcastsService.findAll(query);
  }
}
```

### Custom Validation

```typescript
import { createZodValidationPipe } from '@common/pipes/zod-validation.pipe';

@Post('custom')
async customEndpoint(
  @Body(createZodValidationPipe(CustomSchema)) data: CustomInput
) {
  // Custom validation for specific use cases
}
```

## Error Handling

Zod validation errors are automatically formatted:

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "title.ar",
      "message": "Arabic title is required",
      "code": "too_small"
    },
    {
      "field": "slug",
      "message": "Invalid slug format",
      "code": "invalid_string"
    }
  ],
  "statusCode": 400
}
```

## OpenAPI/Swagger Integration

Zod schemas automatically generate Swagger documentation:

```typescript
export const CreatePodcastSchema = extendApi(
  z.object({
    title: MultilingualContentSchema,
    slug: SlugSchema,
  }),
  {
    title: 'Create Podcast',
    description: 'Schema for creating a new podcast',
    example: {
      title: {
        ar: 'بودكاست تقني',
        en: 'Tech Podcast',
      },
      slug: 'tech-podcast',
    },
  },
);
```

## Best Practices

### 1. Schema Composition

```typescript
// Reuse base schemas
export const UpdatePodcastSchema = CreatePodcastSchema.partial().omit({
  slug: true,
});

// Extend existing schemas
export const PodcastWithStatsSchema = PodcastSchema.extend({
  totalEpisodes: z.number().int().min(0),
  totalDuration: z.number().int().min(0),
});
```

### 2. Complex Validations

```typescript
// Cross-field validation
export const EpisodeSchema = z
  .object({
    mediaSourceType: MediaSourceTypeSchema,
    mediaKey: z.string().optional(),
    externalUrl: z.string().url().optional(),
  })
  .refine(
    (data) => {
      if (data.mediaSourceType === 'INTERNAL') {
        return !!data.mediaKey;
      }
      return !!data.externalUrl;
    },
    {
      message: 'Media source configuration is invalid',
      path: ['mediaKey'], // Error will be associated with this field
    },
  );
```

### 3. Type Safety

```typescript
// Extract types from schemas
export type CreatePodcastInput = z.infer<typeof CreatePodcastSchema>;
export type PodcastResponse = z.infer<typeof PodcastResponseSchema>;

// Use in services
@Injectable()
export class PodcastsService {
  async create(data: CreatePodcastInput): Promise<PodcastResponse> {
    // Full type safety throughout the application
  }
}
```

### 4. Environment-Specific Validation

```typescript
// Development vs production schemas
const baseSchema = z.object({
  email: z.string().email(),
});

export const DevUserSchema = baseSchema.extend({
  debugMode: z.boolean().optional(),
});

export const ProdUserSchema = baseSchema.strict();

export const UserSchema =
  process.env.NODE_ENV === 'development' ? DevUserSchema : ProdUserSchema;
```

## Migration from class-validator

When migrating from class-validator DTOs:

### Before (class-validator)

```typescript
export class CreatePodcastDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;
}
```

### After (Zod)

```typescript
export const CreatePodcastSchema = z.object({
  title: MultilingualContentSchema,
  slug: SlugSchema,
  description: OptionalMultilingualContentSchema.optional(),
});

export class CreatePodcastDto extends createZodDto(CreatePodcastSchema) {}

// Type inference
export type CreatePodcastInput = z.infer<typeof CreatePodcastSchema>;
```

## Performance Considerations

1. **Schema Reuse**: Create schemas once and reuse them
2. **Lazy Evaluation**: Use `z.lazy()` for recursive schemas
3. **Preprocessing**: Use `z.preprocess()` for data transformation
4. **Caching**: Zod automatically caches compiled schemas

## Testing

```typescript
import { CreatePodcastSchema } from './podcast.schema';

describe('CreatePodcastSchema', () => {
  it('should validate valid podcast data', () => {
    const validData = {
      title: { ar: 'عنوان', en: 'Title' },
      slug: 'valid-slug',
    };

    const result = CreatePodcastSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject invalid slug', () => {
    const invalidData = {
      title: { ar: 'عنوان', en: 'Title' },
      slug: 'Invalid Slug!',
    };

    const result = CreatePodcastSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['slug']);
  });
});
```

## Benefits

1. **Type Safety**: Compile-time and runtime type checking
2. **Better DX**: Excellent TypeScript integration and IntelliSense
3. **Performance**: Fast validation with minimal overhead
4. **Maintainability**: Single source of truth for validation and types
5. **Documentation**: Automatic Swagger generation
6. **Error Messages**: Clear, actionable validation errors
7. **Flexibility**: Composable and reusable schemas

## Troubleshooting

### Common Issues

1. **Import Errors**: Ensure all Zod packages are properly installed
2. **Type Inference**: Use `z.infer<typeof Schema>` for type extraction
3. **Swagger Generation**: Use `extendApi()` for better OpenAPI documentation
4. **Circular Dependencies**: Use `z.lazy()` for recursive types

### Debug Mode

Enable detailed validation logging in development:

```typescript
// In development environment
if (process.env.NODE_ENV === 'development') {
  z.setErrorMap((issue, ctx) => {
    console.log('Zod validation issue:', issue);
    return { message: ctx.defaultError };
  });
}
```
