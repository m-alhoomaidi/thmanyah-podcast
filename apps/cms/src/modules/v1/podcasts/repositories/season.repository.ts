import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import {
  SeasonRepository,
  SeasonEntity,
  CreateSeasonData,
  UpdateSeasonData,
} from './season.repository.interface';

@Injectable()
export class PrismaSeasonRepository implements SeasonRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateSeasonData): Promise<SeasonEntity> {
    const season = await this.prisma.season.create({
      data,
      include: {
        _count: {
          select: { episodes: true },
        },
      },
    });

    return season;
  }

  async findById(id: string): Promise<SeasonEntity | null> {
    return this.prisma.season.findUnique({
      where: { id },
      include: {
        _count: {
          select: { episodes: true },
        },
      },
    });
  }

  async findByPodcastId(podcastId: string): Promise<SeasonEntity[]> {
    return this.prisma.season.findMany({
      where: { podcastId },
      include: {
        _count: {
          select: { episodes: true },
        },
      },
      orderBy: { number: 'asc' as const },
    });
  }

  async findByPodcastIdAndNumber(
    podcastId: string,
    number: number,
  ): Promise<SeasonEntity | null> {
    return this.prisma.season.findUnique({
      where: {
        podcastId_number: {
          podcastId,
          number,
        },
      },
      include: {
        _count: {
          select: { episodes: true },
        },
      },
    });
  }

  async findByPodcastIdAndSeasonId(
    podcastId: string,
    seasonId: string,
  ): Promise<SeasonEntity | null> {
    return this.prisma.season.findFirst({
      where: {
        id: seasonId,
        podcastId,
      },
      include: {
        _count: {
          select: { episodes: true },
        },
      },
    });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    where?: object;
    include?: object;
    orderBy?: object;
    includeDeleted?: boolean;
  }): Promise<{
    data: SeasonEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.season.findMany({
        where: options?.where,
        include: options?.include || {
          _count: {
            select: { episodes: true },
          },
        },
        orderBy: options?.orderBy || { createdAt: 'desc' as const },
        skip,
        take: limit,
      }),
      this.prisma.season.count({
        where: options?.where,
      }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdateSeasonData): Promise<SeasonEntity> {
    // Get season before update for cache invalidation
    const existingSeason = await this.prisma.season.findUnique({
      where: { id },
    });

    const season = await this.prisma.season.update({
      where: { id },
      data,
      include: {
        _count: {
          select: { episodes: true },
        },
      },
    });

    return season;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.season.delete({
      where: { id },
    });
  }

  async count(): Promise<number> {
    return this.prisma.season.count();
  }
}
