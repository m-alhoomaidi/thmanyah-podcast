import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CmsClient } from '@thmanya/backend-core';
import { CmsService } from './cms.service';
import cmsConfig from '../../configs/cms.config';

@Module({
  imports: [ConfigModule.forFeature(cmsConfig)],
  providers: [
    {
      provide: CmsClient,
      useFactory: (config) => new CmsClient(config),
      inject: ['CMS_CONFIG'],
    },
    {
      provide: 'CMS_CONFIG',
      useFactory: (configService: ConfigService) => configService.get('cms'),
      inject: [ConfigService],
    },
    CmsService,
  ],
  exports: [CmsClient, CmsService],
})
export class CmsModule {}
