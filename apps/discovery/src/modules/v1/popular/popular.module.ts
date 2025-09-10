import { Module } from '@nestjs/common';
import { PrismaModule } from '@thmanya/backend-core';
import { PopularController } from './popular.controller';
import { PopularService } from './popular.service';
import { PopularRepository } from './popular.repository';

@Module({
  imports: [PrismaModule],
  controllers: [PopularController],
  providers: [PopularService, PopularRepository],
  exports: [PopularService],
})
export class PopularModule {}
