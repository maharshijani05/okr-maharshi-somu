import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseFilters,
} from '@nestjs/common';
import { KeyResultsService } from './key-results.service';
import { KeyResultNotFoundExceptionFilter } from './filters/key-result-not-found.filter';
import { ObjectiveNotFoundExceptionFilter } from '../filters/objective-not-found.filter';
import { CreateKeyResultDto } from '../dto/create-key-result.dto';
import { UpdateKeyResultDto } from './dto/update-key-result.dto';

@Controller('objectives/:objectiveId/key-results')
@UseFilters(KeyResultNotFoundExceptionFilter, ObjectiveNotFoundExceptionFilter)
export class KeyResultsController {
  constructor(private readonly keyResultsService: KeyResultsService) {}

  @Get()
  async findAllByObjectiveId(@Param('objectiveId') objectiveId: string) {
    return this.keyResultsService.findAllByObjectiveId(objectiveId);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.keyResultsService.findById(id);
  }

  @Post()
  async create(
    @Param('objectiveId') objectiveId: string,
    @Body() data: CreateKeyResultDto,
  ) {
    return this.keyResultsService.create(objectiveId, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.keyResultsService.delete(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: UpdateKeyResultDto) {
    return this.keyResultsService.update(id, data);
  }
}
