import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import {
  LoggerProvider,
  PrismaService,
  CacheService,
} from '@thmanya/backend-core';
import {
  CreateEpisodeDto,
  UpdateEpisodeDto,
  CreateTagDto,
  PublishStatus,
  MediaSourceType,
} from './dto/episode.dto';
import { MediaHelperService } from '@v1/media/services/media-helper.service';
import { EpisodeRepository } from './repositories/episode.repository.interface';
import { TagRepository } from '@v1/tags/repositories/tag.repository.interface';
import { SearchService } from '@v1/search/search.service';
import { REPOSITORY_TOKENS } from '@common/constants/repository-tokens';

@Injectable()
export class EpisodesService {
  private readonly CACHE_TTL = 60; // 1 minute - episodes change frequently
  private readonly CACHE_KEYS = {
    EPISODE_DETAIL: (id: string) => `episode:detail:${id}`,
    EPISODE_SLUG: (slug: string) => `episode:slug:${slug}`,
    EPISODE_PODCAST: (podcastId: string) => `episode:podcast:${podcastId}`,
    EPISODE_SEASON: (seasonId: string) => `episode:season:${seasonId}`,
    EPISODE_LIST: (page: number, limit: number) =>
      `episode:list:${page}:${limit}`,
    EPISODE_IDS: (ids: string[]) => `episode:ids:${ids.sort().join(',')}`,
  };

  constructor(
    @Inject(REPOSITORY_TOKENS.EPISODE_REPOSITORY)
    private episodeRepository: EpisodeRepository,
    @Inject(REPOSITORY_TOKENS.TAG_REPOSITORY)
    private tagRepository: TagRepository,
    private mediaHelper: MediaHelperService,
    private prisma: PrismaService, // Keep for complex operations until we fully refactor
    private searchService: SearchService,
    private cacheService: CacheService,
    private readonly logger: LoggerProvider,
  ) {}

  async create(createEpisodeDto: CreateEpisodeDto) {
    // Check if slug already exists
    const existingEpisode = await this.episodeRepository.findBySlug(
      createEpisodeDto.slug,
    );

    if (existingEpisode) {
      throw new ConflictException('Episode with this slug already exists');
    }

    if (createEpisodeDto.podcastId) {
      const podcast = await this.prisma.podcast.findUnique({
        where: { id: createEpisodeDto.podcastId },
      });
      if (!podcast) {
        throw new BadRequestException('Podcast not found');
      }
    }

    if (createEpisodeDto.seasonId) {
      const season = await this.prisma.season.findUnique({
        where: { id: createEpisodeDto.seasonId },
      });
      if (!season) {
        throw new BadRequestException('Season not found');
      }
    }

    const { people, tags, ...episodeData } = createEpisodeDto;

    if (
      episodeData.mediaSourceType !== MediaSourceType.INTERNAL &&
      episodeData.externalUrl
    ) {
      const externalMetadata = await this.mediaHelper.extractExternalMetadata(
        episodeData.externalUrl,
        episodeData.mediaSourceType,
      );
      if (externalMetadata) {
        episodeData.platformMetadata = externalMetadata;
        episodeData.externalId =
          externalMetadata.videoId || externalMetadata.episodeId;
      }
    }

    const episode = await this.episodeRepository.create(episodeData);

    if (people && people.length > 0) {
      for (const person of people) {
        await this.episodeRepository.addPersonToEpisode(
          episode.id,
          person.personId,
          person.role,
        );
      }
    }

    // Handle tag associations
    if (tags && tags.length > 0) {
      for (const tag of tags) {
        await this.episodeRepository.addTagToEpisode(episode.id, tag.tagId);
      }
    }

    // Invalidate related caches
    await this.invalidateEpisodeCaches(episode.podcastId, episode.seasonId);

    //TODO enhance this once convert the status to published
    try {
      await this.searchService.indexEpisode(episode.id);
    } catch (error) {
      this.logger.error(
        `Failed to index episode ${episode.id} in search:`,
        error,
      );
    }

    return this.findOne(episode.id);
  }

  async findAll(
    page = 1,
    limit = 10,
    status?: PublishStatus,
    podcastId?: string,
    seasonId?: string,
    search?: string,
  ) {
    const searchOptions = {
      status,
      podcastId,
      seasonId,
      search,
    };

    const result = await this.episodeRepository.search(searchOptions, {
      page,
      limit,
    });

    return {
      episodes: result.data,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  async findOne(id: string) {
    const cacheKey = this.CACHE_KEYS.EPISODE_DETAIL(id);

    const episode = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        return this.episodeRepository.findById(id);
      },
      this.CACHE_TTL,
    );

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    return episode;
  }

  async findBySlug(slug: string) {
    const cacheKey = this.CACHE_KEYS.EPISODE_SLUG(slug);

    const episode = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        return this.episodeRepository.findBySlug(slug);
      },
      this.CACHE_TTL,
    );

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    return episode;
  }

  async getBatch(ids: string[]) {
    if (!ids || ids.length === 0) {
      return { episodes: [] };
    }

    const episodes = await this.episodeRepository.findByIds(ids);
    return { episodes };
  }

  async update(id: string, updateEpisodeDto: UpdateEpisodeDto) {
    const episode = await this.episodeRepository.findById(id);

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    const { people, tags, ...episodeData } = updateEpisodeDto;

    // Update episode basic data
    await this.episodeRepository.update(id, episodeData);

    // Handle people associations update
    if (people !== undefined) {
      // Remove existing associations (would need to get current people first)
      // For now, using prisma directly for complex operations
      await this.prisma.episodePerson.deleteMany({
        where: { episodeId: id },
      });

      // Add new associations
      if (people.length > 0) {
        for (const person of people) {
          await this.episodeRepository.addPersonToEpisode(
            id,
            person.personId,
            person.role,
          );
        }
      }
    }

    // Handle tag associations update
    if (tags !== undefined) {
      // Remove existing associations
      await this.prisma.episodeTag.deleteMany({
        where: { episodeId: id },
      });

      // Add new associations
      if (tags.length > 0) {
        for (const tag of tags) {
          await this.episodeRepository.addTagToEpisode(id, tag.tagId);
        }
      }
    }

    // Invalidate related caches
    await this.invalidateEpisodeCaches(episode.id, episode.seasonId);

    // Re-index in search (always reindex on update to handle status changes)
    try {
      await this.searchService.indexEpisode(id);
    } catch (error) {
      // Log error but don't fail the episode update
      console.error(`Failed to reindex episode ${id} in search:`, error);
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    const episode = await this.episodeRepository.findById(id);

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    await this.episodeRepository.delete(id);

    // Invalidate related caches
    await this.invalidateEpisodeCaches(episode.podcastId, episode.seasonId);

    // Remove from search index
    try {
      await this.searchService.indexEpisode(id); // This will remove it since it's deleted
    } catch (error) {
      // Log error but don't fail the episode deletion
      console.error(`Failed to remove episode ${id} from search:`, error);
    }

    return { message: 'Episode deleted successfully' };
  }

  // Tags management
  async createTag(createTagDto: CreateTagDto) {
    const existingTag = await this.tagRepository.findByMultilingualName(
      createTagDto.name,
    );

    if (existingTag) {
      throw new ConflictException('Tag with this name already exists');
    }

    return this.tagRepository.create(createTagDto);
  }

  async findAllTags(page = 1, limit = 10, search?: string) {
    let result;

    if (search) {
      result = await this.tagRepository.searchByName(search, { page, limit });
    } else {
      result = await this.tagRepository.findAll({ page, limit });
    }

    return {
      tags: result.data,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  async updateTag(id: string, updateTagDto: Partial<CreateTagDto>) {
    const tag = await this.tagRepository.findById(id);

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    // Check if name already exists (if updating name)
    if (updateTagDto.name) {
      const existingTag = await this.tagRepository.findByMultilingualName(
        updateTagDto.name,
      );

      if (existingTag && existingTag.id !== id) {
        throw new ConflictException('Tag with this name already exists');
      }
    }

    return this.tagRepository.update(id, updateTagDto);
  }

  async deleteTag(id: string) {
    const tag = await this.tagRepository.findById(id);

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    await this.tagRepository.delete(id);

    return { message: 'Tag deleted successfully' };
  }

  private async invalidateEpisodeCaches(
    podcastId?: string | null,
    seasonId?: string | null,
  ): Promise<void> {
    const patterns = ['episode:list:*'];

    if (podcastId) {
      patterns.push(`episode:podcast:${podcastId}`);
    }

    if (seasonId) {
      patterns.push(`episode:season:${seasonId}`);
    }

    await Promise.all(
      patterns.map((pattern) => this.cacheService.invalidatePattern(pattern)),
    );
  }
}
