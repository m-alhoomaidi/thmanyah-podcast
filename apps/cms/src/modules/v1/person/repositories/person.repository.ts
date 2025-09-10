import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import {
  PersonRepository,
  PersonEntity,
  CreatePersonData,
  UpdatePersonData,
} from './person.repository.interface';

@Injectable()
export class PrismaPersonRepository implements PersonRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePersonData): Promise<PersonEntity> {
    return this.prisma.person.create({
      data,
      include: this.getDefaultInclude(),
    });
  }

  async findById(id: string): Promise<PersonEntity | null> {
    return this.prisma.person.findUnique({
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
    data: PersonEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.person.findMany({
        where: options?.where,
        skip,
        take: limit,
        include: options?.include || this.getDefaultInclude(),
        orderBy: options?.orderBy || { createdAt: 'desc' },
      }),
      this.prisma.person.count({ where: options?.where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdatePersonData): Promise<PersonEntity> {
    return this.prisma.person.update({
      where: { id },
      data,
      include: this.getDefaultInclude(),
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.person.delete({
      where: { id },
    });
  }

  async findByRole(
    role: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: PersonEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: { role: { equals: role, mode: 'insensitive' } },
    });
  }

  async searchByName(
    searchTerm: string,
    options?: { page?: number; limit?: number },
  ): Promise<{
    data: PersonEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.findAll({
      ...options,
      where: {
        name: { contains: searchTerm, mode: 'insensitive' },
      },
    });
  }

  async findWithEpisodeCount(id: string): Promise<PersonEntity | null> {
    return this.prisma.person.findUnique({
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

  async count(where?: any): Promise<number> {
    return this.prisma.person.count({ where });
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
