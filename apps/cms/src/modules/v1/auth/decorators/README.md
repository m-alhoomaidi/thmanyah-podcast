# Internal Decorator Usage

The `@Internal()` decorator allows you to mark endpoints as internal-only, bypassing JWT authentication requirements.

## How to Use

### 1. Import the decorator

```typescript
import { Internal } from '../auth/decorators/internal.decorator';
```

### 2. Apply to any endpoint

```typescript
@Get()
@Internal() // This endpoint is now internal-only and doesn't require JWT
@ApiOperation({ summary: 'Get all episodes with pagination' })
findAll() {
  return this.episodesService.findAll();
}
```

### 3. Controller Setup

Make sure your controller uses the `ConditionalAuthGuard`:

```typescript
@Controller('v1/episodes')
@UseGuards(ConditionalAuthGuard) // This handles both internal and JWT auth
export class EpisodesController {
  // ... your endpoints
}
```

## Behavior

- **With `@Internal()`**: Endpoint bypasses JWT authentication completely
- **Without `@Internal()`**: Endpoint requires valid JWT token (normal behavior)

## Example

```typescript
@Controller('v1/episodes')
@UseGuards(ConditionalAuthGuard)
export class EpisodesController {
  @Get()
  @Internal() // No JWT required
  findAll() {
    return this.episodesService.findAll();
  }

  @Post()
  // No @Internal() decorator - JWT required
  create(@Body() createDto: CreateEpisodeDto) {
    return this.episodesService.create(createDto);
  }
}
```

## Security Note

The `@Internal()` decorator should only be used for endpoints that are meant for internal service-to-service communication or trusted internal operations. These endpoints will be accessible without authentication.
