import { REPOSITORY_TOKENS } from '@/common/constants/repository-tokens';
import { PersonRepository } from './repositories/person.repository.interface';
import { Inject, NotFoundException } from '@nestjs/common';
import { CreatePersonDto } from './dto/create-person.dto';
import { SearchService } from '../search/search.service';

export class PersonService {
  constructor(
    @Inject(REPOSITORY_TOKENS.PERSON_REPOSITORY)
    private personRepository: PersonRepository,
  ) {}

  async createPerson(createPersonDto: CreatePersonDto) {
    const people = await this.personRepository.create(createPersonDto);

    return people;
  }

  async findAllperson(page = 1, limit = 10, search?: string) {
    let result;

    if (search) {
      result = await this.personRepository.searchByName(search, {
        page,
        limit,
      });
    } else {
      result = await this.personRepository.findAll({ page, limit });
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

    return this.personRepository.update(id, updatePersonDto);
  }

  async deletePerson(id: string) {
    const person = await this.personRepository.findById(id);

    if (!person) {
      throw new NotFoundException('Person not found');
    }

    await this.personRepository.delete(id);

    return { message: 'Person deleted successfully' };
  }
}
