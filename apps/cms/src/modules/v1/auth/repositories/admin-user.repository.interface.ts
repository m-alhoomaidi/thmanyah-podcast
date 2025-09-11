import { BaseRepository } from '@thmanya/backend-core';
import { AdminRole } from '@prisma/client';

export interface AdminUserEntity {
  id: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAdminUserData {
  email: string;
  passwordHash: string;
  role: AdminRole;
}

export interface UpdateAdminUserData {
  email?: string;
  passwordHash?: string;
  role?: AdminRole;
  isActive?: boolean;
}

export interface AdminUserRepository
  extends BaseRepository<
    AdminUserEntity,
    CreateAdminUserData,
    UpdateAdminUserData
  > {
  findByEmail(email: string): Promise<AdminUserEntity | null>;
}
