import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import {
  EpisodeRepository,
  EpisodeEntity,
  CreateEpisodeData,
  UpdateEpisodeData,
  EpisodeSearchOptions,
} from './episode.repository.interface';
import {
  buildWhereClause,
  buildIncludeClause,
} from '@common/utils/soft-delete.util';

@Injectable()
export class PrismaEpisodeRepository implements EpisodeRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateEpisodeData): Promise<EpisodeEntity> {
    const { podcastId, seasonId, ...episodeData } = data;

    const createData: any = {
      ...episodeData,
    };

    if (podcastId) {
      createData.podcast = { connect: { id: podcastId } };
    }

    if (seasonId) {
      createData.season = { connect: { id: seasonId } };
    }

    return this.prisma.episode.create({
      data: createData,
      include: this.getDefaultInclude(),
    });
  }

  async findById(
    id: string,
    includeDeleted = false,
  ): Promise<EpisodeEntity | null> {
    return this.prisma.episode.findFirst({
      where: buildWhereClause({ id }, includeDeleted),
      include: this.getDefaultInclude(),
    });
  }

  async findByIds(ids: string[]): Promise<EpisodeEntity[]> {
    if (!ids || ids.length === 0) {
      return [];
    }

    return this.prisma.episode.findMany({
      where: {
        id: { in: ids },
        deletedAt: null, // Only get non-deleted episodes
      },
      include: this.getDefaultInclude(),
    });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    where?: any;
    include?: any;
    orderBy?: any;
  }): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.episode.findMany({
        where: options?.where,
        skip,
        take: limit,
        include: options?.include || this.getDefaultInclude(),
        orderBy: options?.orderBy || { createdAt: 'desc' },
      }),
      this.prisma.episode.count({ where: options?.where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdateEpisodeData): Promise<EpisodeEntity> {
    const { podcastId, seasonId, ...episodeData } = data;

    const updateData: any = {
      ...episodeData,
    };

    if (podcastId !== undefined) {
      updateData.podcast = podcastId
        ? { connect: { id: podcastId } }
        : { disconnect: true };
    }

    if (seasonId !== undefined) {
      updateData.season = seasonId
        ? { connect: { id: seasonId } }
        : { disconnect: true };
    }

    return this.prisma.episode.update({
      where: { id },
      data: updateData,
      include: this.getDefaultInclude(),
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.episode.delete({
      where: { id },
    });
  }

  async findBySlug(slug: string): Promise<EpisodeEntity | null> {
    return this.prisma.episode.findUnique({
      where: { slug },
      include: this.getDefaultInclude(),
    });
  }

  async findByPodcast(
    podcastId: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: { podcastId },
      orderBy: { publishAt: 'desc' },
    });
  }

  async findBySeason(
    seasonId: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: { seasonId },
      orderBy: { publishAt: 'desc' },
    });
  }

  async findByStatus(
    status: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: { status },
      orderBy: { publishAt: 'desc' },
    });
  }

  async search(
    searchOptions: EpisodeSearchOptions,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: EpisodeEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where: any = {};

    if (searchOptions.status) {
      where.status = searchOptions.status;
    }

    if (searchOptions.podcastId) {
      where.podcastId = searchOptions.podcastId;
    }

    if (searchOptions.seasonId) {
      where.seasonId = searchOptions.seasonId;
    }

    if (searchOptions.mediaSourceType) {
      where.mediaSourceType = searchOptions.mediaSourceType;
    }

    if (searchOptions.search) {
      where.OR = [
        { title: { contains: searchOptions.search, mode: 'insensitive' } },
        { summary: { contains: searchOptions.search, mode: 'insensitive' } },
        {
          description: { contains: searchOptions.search, mode: 'insensitive' },
        },
        { transcript: { contains: searchOptions.search, mode: 'insensitive' } },
      ];
    }

    if (searchOptions.minDuration || searchOptions.maxDuration) {
      where.durationSec = {};
      if (searchOptions.minDuration)
        where.durationSec.gte = searchOptions.minDuration;
      if (searchOptions.maxDuration)
        where.durationSec.lte = searchOptions.maxDuration;
    }

    if (searchOptions.publishedAfter || searchOptions.publishedBefore) {
      where.publishAt = {};
      if (searchOptions.publishedAfter)
        where.publishAt.gte = searchOptions.publishedAfter;
      if (searchOptions.publishedBefore)
        where.publishAt.lte = searchOptions.publishedBefore;
    }

    return this.findAll({
      ...options,
      where,
      orderBy: { publishAt: 'desc' },
    });
  }

  async findByExternalId(externalId: string): Promise<EpisodeEntity | null> {
    return this.prisma.episode.findFirst({
      where: { externalId },
      include: this.getDefaultInclude(),
    });
  }

  async addPersonToEpisode(
    episodeId: string,
    personId: string,
    role?: string,
  ): Promise<void> {
    await this.prisma.episodePerson.create({
      data: {
        episodeId,
        personId,
        role,
      },
    });
  }

  async removePersonFromEpisode(
    episodeId: string,
    personId: string,
  ): Promise<void> {
    await this.prisma.episodePerson.delete({
      where: {
        episodeId_personId: {
          episodeId,
          personId,
        },
      },
    });
  }

  async addTagToEpisode(episodeId: string, tagId: string): Promise<void> {
    await this.prisma.episodeTag.create({
      data: {
        episodeId,
        tagId,
      },
    });
  }

  async removeTagFromEpisode(episodeId: string, tagId: string): Promise<void> {
    await this.prisma.episodeTag.delete({
      where: {
        episodeId_tagId: {
          episodeId,
          tagId,
        },
      },
    });
  }

  async count(where?: any): Promise<number> {
    return this.prisma.episode.count({ where });
  }

  private getDefaultInclude() {
    return {
      podcast: {
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          language: true,
        },
      },
      season: {
        select: {
          id: true,
          number: true,
        },
      },
      people: {
        include: {
          person: {
            select: {
              id: true,
              name: true,
              role: true,
              avatarUrl: true,
            },
          },
        },
      },
      tags: {
        include: {
          tag: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    };
  }
}
