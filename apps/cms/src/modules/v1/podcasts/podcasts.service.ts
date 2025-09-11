import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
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
  constructor(
    @Inject(REPOSITORY_TOKENS.PODCAST_REPOSITORY)
    private podcastRepository: PodcastRepository,
    private prisma: PrismaService, // Keep for season management until we have SeasonRepository
    private searchService: SearchService,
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

    try {
      await this.searchService.indexPodcast(podcast.id);
    } catch (error) {
      console.error(`Failed to index podcast ${podcast.id} in search:`, error);
    }

    return podcast;
  }

  async findAll(page = 1, limit = 10, category?: string, language?: string) {
    const where: any = {};

    if (category) {
      where.category = category;
    }
    if (language) {
      where.language = language;
    }

    const result = await this.podcastRepository.findAll({
      page,
      limit,
      where,
      orderBy: { createdAt: 'desc' },
    });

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
    const podcast = await this.podcastRepository.findById(id);

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    return podcast;
  }

  async findBySlug(slug: string) {
    const podcast = await this.podcastRepository.findBySlug(slug);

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

    // Remove from search index
    try {
      await this.searchService.indexPodcast(id); // This will remove it since it's deleted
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

    return this.prisma.season.create({
      data: {
        number: createSeasonDto.number,
        podcastId,
      },
    });
  }

  async getSeasons(podcastId: string) {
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

    return { message: 'Season deleted successfully' };
  }
}
