import { Module } from '@nestjs/common';
import { MediaHelperService } from './services/media-helper.service';

@Module({
  providers: [MediaHelperService],
  exports: [MediaHelperService],
})
export class MediaModule {}
