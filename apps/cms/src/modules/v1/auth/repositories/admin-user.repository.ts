import { Injectable } from '@nestjs/common';
import { PrismaService } from '@thmanya/backend-core';
import {
  AdminUserRepository,
  AdminUserEntity,
  CreateAdminUserData,
  UpdateAdminUserData,
} from './admin-user.repository.interface';

@Injectable()
export class PrismaAdminUserRepository implements AdminUserRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateAdminUserData): Promise<AdminUserEntity> {
    return this.prisma.adminUser.create({
      data,
    });
  }

  async findById(id: string): Promise<AdminUserEntity | null> {
    return this.prisma.adminUser.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<AdminUserEntity | null> {
    return this.prisma.adminUser.findUnique({
      where: { email },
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
    data: AdminUserEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.adminUser.findMany({
        where: options?.where,
        ...(options?.include && { include: options.include }),
        orderBy: options?.orderBy || { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.adminUser.count({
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

  async update(
    id: string,
    data: UpdateAdminUserData,
  ): Promise<AdminUserEntity> {
    const user = await this.prisma.adminUser.update({
      where: { id },
      data,
    });

    return user;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.adminUser.delete({
      where: { id },
    });
  }

  async count(): Promise<number> {
    return this.prisma.adminUser.count();
  }
}
