import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import {
  PodcastRepository,
  PodcastEntity,
  CreatePodcastData,
  UpdatePodcastData,
} from './podcast.repository.interface';
import {
  buildWhereClause,
  buildIncludeClause,
} from '@common/utils/soft-delete.util';

@Injectable()
export class PrismaPodcastRepository implements PodcastRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePodcastData): Promise<PodcastEntity> {
    return this.prisma.podcast.create({
      data,
      include: {
        seasons: {
          orderBy: { number: 'asc' },
        },
        _count: {
          select: {
            episodes: true,
            seasons: true,
          },
        },
      },
    });
  }

  async findById(
    id: string,
    includeDeleted = false,
  ): Promise<PodcastEntity | null> {
    return this.prisma.podcast.findFirst({
      where: buildWhereClause({ id }, includeDeleted),
      include: {
        seasons: {
          orderBy: { number: 'asc' },
          include: {
            _count: {
              select: { episodes: true },
            },
          },
        },
        episodes: {
          where: { status: 'PUBLISHED' },
          orderBy: { publishAt: 'desc' },
          take: 10,
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            publishAt: true,
            durationSec: true,
          },
        },
        _count: {
          select: {
            episodes: true,
            seasons: true,
          },
        },
      },
    });
  }

  async findByIds(ids: string[]): Promise<PodcastEntity[]> {
    if (!ids || ids.length === 0) {
      return [];
    }

    return this.prisma.podcast.findMany({
      where: {
        id: { in: ids },
        deletedAt: null, // Only get non-deleted podcasts
      },
      include: {
        seasons: {
          orderBy: { number: 'asc' },
        },
        _count: {
          select: {
            episodes: true,
            seasons: true,
          },
        },
      },
    });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    where?: any;
    include?: any;
    orderBy?: any;
    includeDeleted?: boolean;
  }): Promise<{
    data: PodcastEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;
    const includeDeleted = options?.includeDeleted || false;

    const whereClause = buildWhereClause(options?.where, includeDeleted);
    const includeClause = buildIncludeClause(
      options?.include || {
        seasons: {
          orderBy: { number: 'asc' },
        },
        _count: {
          select: {
            episodes: true,
            seasons: true,
          },
        },
      },
      includeDeleted,
    );

    const [data, total] = await Promise.all([
      this.prisma.podcast.findMany({
        where: whereClause,
        skip,
        take: limit,
        include: includeClause,
        orderBy: options?.orderBy || { createdAt: 'desc' },
      }),
      this.prisma.podcast.count({ where: whereClause }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdatePodcastData): Promise<PodcastEntity> {
    return this.prisma.podcast.update({
      where: { id },
      data,
      include: {
        seasons: {
          orderBy: { number: 'asc' },
        },
        _count: {
          select: {
            episodes: true,
            seasons: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.podcast.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hardDelete(id: string): Promise<void> {
    await this.prisma.podcast.delete({
      where: { id },
    });
  }

  async findBySlug(
    slug: string,
    includeDeleted = false,
  ): Promise<PodcastEntity | null> {
    return this.prisma.podcast.findFirst({
      where: buildWhereClause({ slug }, includeDeleted),
      include: {
        seasons: {
          orderBy: { number: 'asc' },
        },
        episodes: {
          where: { status: 'PUBLISHED' },
          orderBy: { publishAt: 'desc' },
          take: 10,
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            publishAt: true,
            durationSec: true,
          },
        },
      },
    });
  }

  async findByCategory(
    category: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: PodcastEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: { category: { equals: category, mode: 'insensitive' } },
    });
  }

  async findByLanguage(
    language: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: PodcastEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: { language },
    });
  }

  async findWithEpisodeCount(id: string): Promise<PodcastEntity | null> {
    return this.prisma.podcast.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            episodes: {
              where: {
                status: 'PUBLISHED',
                publishAt: { lte: new Date() },
              },
            },
            seasons: true,
          },
        },
      },
    });
  }

  async count(where?: any, includeDeleted = false): Promise<number> {
    return this.prisma.podcast.count({
      where: buildWhereClause(where, includeDeleted),
    });
  }

  async findMany(options: {
    where?: any;
    skip?: number;
    take?: number;
    orderBy?: any;
  }): Promise<PodcastEntity[]> {
    return this.prisma.podcast.findMany({
      where: buildWhereClause(options.where, false),
      skip: options.skip,
      take: options.take,
      orderBy: options.orderBy,
      include: this.getDefaultInclude(),
    });
  }

  async getSeasons?(podcastId: string): Promise<any[]> {
    return this.prisma.season.findMany({
      where: { podcastId },
      orderBy: { number: 'asc' },
    });
  }

  async createSeason?(podcastId: string, data: any): Promise<any> {
    return this.prisma.season.create({
      data: {
        ...data,
        podcastId,
      },
    });
  }

  private getDefaultInclude() {
    return {
      seasons: {
        orderBy: { number: 'asc' as const },
      },
      _count: {
        select: {
          episodes: true,
          seasons: true,
        },
      },
    };
  }
}
