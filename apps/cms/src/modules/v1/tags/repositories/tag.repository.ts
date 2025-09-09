import { Injectable } from '@nestjs/common';
import { PrismaService } from '@providers/prisma/prisma.service';
import { TagRepository, TagEntity, CreateTagData, UpdateTagData } from './tag.repository.interface';

@Injectable()
export class PrismaTagRepository implements TagRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateTagData): Promise<TagEntity> {
    return this.prisma.tag.create({
      data,
      include: this.getDefaultInclude(),
    });
  }

  async findById(id: string): Promise<TagEntity | null> {
    return this.prisma.tag.findUnique({
      where: { id },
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
    data: TagEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.tag.findMany({
        where: options?.where,
        skip,
        take: limit,
        include: options?.include || this.getDefaultInclude(),
        orderBy: options?.orderBy || { createdAt: 'desc' },
      }),
      this.prisma.tag.count({ where: options?.where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdateTagData): Promise<TagEntity> {
    return this.prisma.tag.update({
      where: { id },
      data,
      include: this.getDefaultInclude(),
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.tag.delete({
      where: { id },
    });
  }

  async findByName(name: string): Promise<TagEntity | null> {
    return this.prisma.tag.findFirst({
      where: {
        name: {
          equals: name,
        },
      },
      include: this.getDefaultInclude(),
    });
  }

  async findByMultilingualName(nameObj: any): Promise<TagEntity | null> {
    return this.prisma.tag.findFirst({
      where: {
        OR: [
          {
            name: {
              path: ['ar'],
              equals: nameObj.ar,
            },
          },
          {
            name: {
              path: ['en'],
              equals: nameObj.en,
            },
          },
        ],
      },
      include: this.getDefaultInclude(),
    });
  }

  async searchByName(
    searchTerm: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: TagEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: {
        name: {
          string_contains: searchTerm,
        },
      },
    });
  }

  async findWithEpisodeCount(id: string): Promise<TagEntity | null> {
    return this.prisma.tag.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            episodes: true,
          },
        },
      },
    });
  }

  async findPopularTags(limit: number = 10): Promise<TagEntity[]> {
    return this.prisma.tag.findMany({
      include: {
        _count: {
          select: {
            episodes: true,
          },
        },
      },
      orderBy: {
        episodes: {
          _count: 'desc',
        },
      },
      take: limit,
    });
  }

  async count(where?: any): Promise<number> {
    return this.prisma.tag.count({ where });
  }

  private getDefaultInclude() {
    return {
      _count: {
        select: {
          episodes: true,
        },
      },
    };
  }
}
