import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { PrismaService, CacheService } from '@thmanya/backend-core';
import {
  CreatePodcastDto,
  UpdatePodcastDto,
  CreateSeasonDto,
} from './dto/podcast.dto';
import { PodcastRepository } from './repositories/podcast.repository.interface';
import { SearchService } from '@v1/search/search.service';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Injectable()
export class PodcastsService {
  private readonly CACHE_TTL = 300; // 5 minutes
  private readonly CACHE_KEYS = {
    PODCAST_LIST: (
      page: number,
      limit: number,
      category?: string,
      language?: string,
    ) =>
      `podcasts:list:${page}:${limit}:${category || 'all'}:${language || 'all'}`,
    PODCAST_DETAIL: (id: string) => `podcast:detail:${id}`,
    PODCAST_SLUG: (slug: string) => `podcast:slug:${slug}`,
    PODCAST_SEASONS: (id: string) => `podcast:seasons:${id}`,
  };

  constructor(
    @Inject(REPOSITORY_TOKENS.PODCAST_REPOSITORY)
    private podcastRepository: PodcastRepository,
    private prisma: PrismaService, // Keep for season management until we have SeasonRepository
    private searchService: SearchService,
    private cacheService: CacheService,
  ) {}

  async create(createPodcastDto: CreatePodcastDto) {
    // Check if slug already exists
    const existingPodcast = await this.podcastRepository.findBySlug(
      createPodcastDto.slug,
    );

    if (existingPodcast) {
      throw new ConflictException('Podcast with this slug already exists');
    }

    const podcast = await this.podcastRepository.create(createPodcastDto);

    // Invalidate podcast list caches
    await this.cacheService.invalidatePattern('podcasts:list:*');

    try {
      await this.searchService.indexPodcast(podcast.id);
    } catch (error) {
      console.error(`Failed to index podcast ${podcast.id} in search:`, error);
    }

    return podcast;
  }

  async findAll(page = 1, limit = 10, category?: string, language?: string) {
    const cacheKey = this.CACHE_KEYS.PODCAST_LIST(
      page,
      limit,
      category,
      language,
    );

    const result = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        const where: any = {};

        if (category) {
          where.category = category;
        }
        if (language) {
          where.language = language;
        }

        return this.podcastRepository.findAll({
          page,
          limit,
          where,
          orderBy: { createdAt: 'desc' },
        });
      },
      this.CACHE_TTL,
    );

    return {
      podcasts: result.data,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  async findOne(id: string) {
    const cacheKey = this.CACHE_KEYS.PODCAST_DETAIL(id);

    const podcast = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        return this.podcastRepository.findById(id);
      },
      this.CACHE_TTL,
    );

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    return podcast;
  }

  async findBySlug(slug: string) {
    const cacheKey = this.CACHE_KEYS.PODCAST_SLUG(slug);

    const podcast = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        return this.podcastRepository.findBySlug(slug);
      },
      this.CACHE_TTL,
    );

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    return podcast;
  }

  async getBatch(ids: string[]) {
    if (!ids || ids.length === 0) {
      return { podcasts: [] };
    }

    const podcasts = await this.podcastRepository.findByIds(ids);
    return { podcasts };
  }

  async update(id: string, updatePodcastDto: UpdatePodcastDto) {
    const podcast = await this.podcastRepository.findById(id);

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    const updatedPodcast = await this.podcastRepository.update(
      id,
      updatePodcastDto,
    );

    // Invalidate related caches
    await this.cacheService.invalidatePattern('podcasts:list:*');
    await this.cacheService.del(this.CACHE_KEYS.PODCAST_DETAIL(id));
    await this.cacheService.del(this.CACHE_KEYS.PODCAST_SLUG(podcast.slug));

    // Re-index in search
    try {
      await this.searchService.indexPodcast(id);
    } catch (error) {
      // Log error but don't fail the podcast update
      console.error(`Failed to reindex podcast ${id} in search:`, error);
    }

    return updatedPodcast;
  }

  async remove(id: string) {
    const podcast = await this.podcastRepository.findById(id);

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    await this.podcastRepository.delete(id);

    // Invalidate related caches
    await this.cacheService.invalidatePattern('podcasts:list:*');
    await this.cacheService.del(this.CACHE_KEYS.PODCAST_DETAIL(id));
    await this.cacheService.del(this.CACHE_KEYS.PODCAST_SLUG(podcast.slug));

    // Remove from search index
    try {
      await this.searchService.indexPodcast(id);
    } catch (error) {
      // Log error but don't fail the podcast deletion
      console.error(`Failed to remove podcast ${id} from search:`, error);
    }

    return { message: 'Podcast deleted successfully' };
  }

  // Season management
  async createSeason(podcastId: string, createSeasonDto: CreateSeasonDto) {
    const podcast = await this.prisma.podcast.findUnique({
      where: { id: podcastId },
    });

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    // Check if season number already exists for this podcast
    const existingSeason = await this.prisma.season.findUnique({
      where: {
        podcastId_number: {
          podcastId,
          number: createSeasonDto.number,
        },
      },
    });

    if (existingSeason) {
      throw new ConflictException(
        'Season with this number already exists for this podcast',
      );
    }

    const season = await this.prisma.season.create({
      data: {
        number: createSeasonDto.number,
        podcastId,
      },
    });

    // Invalidate podcast seasons cache
    await this.cacheService.del(this.CACHE_KEYS.PODCAST_SEASONS(podcastId));

    return season;
  }

  async getSeasons(podcastId: string) {
    const cacheKey = this.CACHE_KEYS.PODCAST_SEASONS(podcastId);

    return this.cacheService.getOrSet(
      cacheKey,
      async () => {
        const podcast = await this.prisma.podcast.findUnique({
          where: { id: podcastId },
        });

        if (!podcast) {
          throw new NotFoundException('Podcast not found');
        }

        return this.prisma.season.findMany({
          where: { podcastId },
          include: {
            _count: {
              select: { episodes: true },
            },
          },
          orderBy: { number: 'asc' },
        });
      },
      this.CACHE_TTL,
    );
  }

  async deleteSeason(podcastId: string, seasonId: string) {
    const season = await this.prisma.season.findFirst({
      where: { id: seasonId, podcastId },
    });

    if (!season) {
      throw new NotFoundException('Season not found');
    }

    await this.prisma.season.delete({
      where: { id: seasonId },
    });

    // Invalidate podcast seasons cache
    await this.cacheService.del(this.CACHE_KEYS.PODCAST_SEASONS(podcastId));

    return { message: 'Season deleted successfully' };
  }
}
