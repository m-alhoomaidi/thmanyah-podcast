import { REPOSITORY_TOKENS } from '@/common/constants/repository-tokens';
import { PersonRepository } from './repositories/person.repository.interface';
import { Inject, NotFoundException, Injectable } from '@nestjs/common';
import { CreatePersonDto } from './dto/create-person.dto';
import { CacheService } from '@thmanya/backend-core';

@Injectable()
export class PersonService {
  private readonly CACHE_TTL = 300; // 5 minutes
  private readonly CACHE_KEYS = {
    PERSON_DETAIL: (id: string) => `person:detail:${id}`,
    PERSON_LIST: (page: number, limit: number) =>
      `person:list:${page}:${limit}`,
    PERSON_SEARCH: (query: string, page: number, limit: number) =>
      `person:search:${query}:${page}:${limit}`,
  };

  constructor(
    @Inject(REPOSITORY_TOKENS.PERSON_REPOSITORY)
    private personRepository: PersonRepository,
    private cacheService: CacheService,
  ) {}

  async createPerson(createPersonDto: CreatePersonDto) {
    const people = await this.personRepository.create(createPersonDto);

    // Invalidate person list caches
    await this.cacheService.invalidatePattern('person:list:*');

    return people;
  }

  async findAllperson(page = 1, limit = 10, search?: string) {
    let cacheKey: string;
    let result;

    if (search) {
      cacheKey = this.CACHE_KEYS.PERSON_SEARCH(search, page, limit);
      result = await this.cacheService.getOrSet(
        cacheKey,
        async () => {
          return this.personRepository.searchByName(search, {
            page,
            limit,
          });
        },
        this.CACHE_TTL,
      );
    } else {
      cacheKey = this.CACHE_KEYS.PERSON_LIST(page, limit);
      result = await this.cacheService.getOrSet(
        cacheKey,
        async () => {
          return this.personRepository.findAll({ page, limit });
        },
        this.CACHE_TTL,
      );
    }

    return {
      person: result.data,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  async updatePerson(id: string, updatePersonDto: Partial<CreatePersonDto>) {
    const person = await this.personRepository.findById(id);

    if (!person) {
      throw new NotFoundException('Person not found');
    }

    const updatedPerson = await this.personRepository.update(
      id,
      updatePersonDto,
    );

    // Invalidate related caches
    await this.cacheService.invalidatePattern('person:list:*');
    await this.cacheService.invalidatePattern('person:search:*');
    await this.cacheService.del(this.CACHE_KEYS.PERSON_DETAIL(id));

    return updatedPerson;
  }

  async deletePerson(id: string) {
    const person = await this.personRepository.findById(id);

    if (!person) {
      throw new NotFoundException('Person not found');
    }

    await this.personRepository.delete(id);

    // Invalidate related caches
    await this.cacheService.invalidatePattern('person:list:*');
    await this.cacheService.invalidatePattern('person:search:*');
    await this.cacheService.del(this.CACHE_KEYS.PERSON_DETAIL(id));

    return { message: 'Person deleted successfully' };
  }
}
