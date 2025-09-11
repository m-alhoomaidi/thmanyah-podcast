import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ConditionalAuthGuard } from '../auth/guards/conditional-auth.guard';
import { Internal } from '../auth/decorators/internal.decorator';
import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PersonService } from './person.service';
import {
  CreatePersonDto,
  PersonResponseDto,
  PaginatedPersonResponseDto,
} from './dto/create-person.dto';

@ApiTags('Person')
@Controller('person')
@UseGuards(ConditionalAuthGuard)
@ApiBearerAuth('bearer')
export class PersonController {
  constructor(private readonly personService: PersonService) {}

  @Post()
  @ApiOperation({ summary: 'Create new person' })
  @ApiResponse({
    status: 201,
    description: 'Person created successfully',
    type: PersonResponseDto,
  })
  createPerson(@Body() createPersonDto: CreatePersonDto) {
    return this.personService.createPerson(createPersonDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all person with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'أحمد' })
  @ApiResponse({
    status: 200,
    description: 'People retrieved successfully',
    type: PaginatedPersonResponseDto,
  })
  findAllperson(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.personService.findAllperson(page, limit, search);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update person' })
  @ApiParam({ name: 'id', description: 'Person ID' })
  @ApiResponse({
    status: 200,
    description: 'Person updated successfully',
    type: PersonResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Person not found' })
  updatePerson(
    @Param('id') id: string,
    @Body() updatePersonDto: Partial<CreatePersonDto>,
  ) {
    return this.personService.updatePerson(id, updatePersonDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete person' })
  @ApiParam({ name: 'id', description: 'Person ID' })
  @ApiResponse({ status: 200, description: 'Person deleted successfully' })
  @ApiResponse({ status: 404, description: 'Person not found' })
  deletePerson(@Param('id') id: string) {
    return this.personService.deletePerson(id);
  }
}
