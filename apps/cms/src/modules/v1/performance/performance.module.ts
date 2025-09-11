import { Module } from '@nestjs/common';
import { PerformanceController } from './performance.controller';
import {
  PerformanceModule as BackendPerformanceModule,
  CacheModule,
} from '@thmanya/backend-core';

@Module({
  imports: [BackendPerformanceModule, CacheModule],
  controllers: [PerformanceController],
})
export class PerformanceModule {}
