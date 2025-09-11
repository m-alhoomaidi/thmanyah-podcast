import { Module } from '@nestjs/common';
import { PrismaPersonRepository } from './repositories/person.repository';
import { REPOSITORY_TOKENS } from '@/common/constants/repository-tokens';
import { PersonController } from './person.controller';
import { PersonService } from './person.service';
import { AuthModule } from '../auth/auth.module';
import { CacheModule } from '@thmanya/backend-core';

@Module({
  imports: [AuthModule, CacheModule],
  controllers: [PersonController],
  providers: [
    PersonService,
    {
      provide: REPOSITORY_TOKENS.PERSON_REPOSITORY,
      useClass: PrismaPersonRepository,
    },
  ],
})
export class PersonModule {}
