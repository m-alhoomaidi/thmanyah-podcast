import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule, SearchDbModule } from '@thmanya/backend-core';
import { SearchService } from './search.service';

@Module({
  imports: [ConfigModule, PrismaModule, SearchDbModule],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
