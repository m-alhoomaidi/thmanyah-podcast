import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { SearchDbModule } from '@thmanya/backend-core';
import { CmsModule } from '../../../providers/cms/cms.module';

@Module({
  imports: [SearchDbModule, CmsModule],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
