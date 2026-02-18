import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Delete,
  Put,
  ParseUUIDPipe,
  UseFilters,
} from '@nestjs/common';
import { ObjectivesService } from './objectives.service';
import { ObjectiveDto } from './dto/objective.dto';
import { ObjectiveNotFoundExceptionFilter } from './filters/objective-not-found.filter';
import {
  CreateObjectiveWithKeyResultsAiDto,
  CreateObjectiveWithKeyResultsDto,
} from './dto/create-objective-with-key-results.dto';
import { ObjectiveAiService } from './objective-ai.service';

@Controller('objectives')
@UseFilters(ObjectiveNotFoundExceptionFilter)
export class ObjectivesController {
  constructor(
    private readonly objectivesService: ObjectivesService,
    private readonly objectiveAiService: ObjectiveAiService,
  ) {}

  @Get()
  getAll() {
    return this.objectivesService.getAll();
  }

  @Get(':id')
  getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.objectivesService.getById(id);
  }

  @Post()
  create(@Body() data: ObjectiveDto) {
    return this.objectivesService.create(data);
  }

  @Post('with-key-results')
  createWithKeyResults(@Body() data: CreateObjectiveWithKeyResultsDto) {
    return this.objectivesService.createWithKeyResults(data);
  }

  @Post('with-key-results/ai')
  createOkrWithAi(@Body() data: CreateObjectiveWithKeyResultsAiDto) {
    return this.objectiveAiService.getChatResponse(data.userPrompt);
  }

  @Delete(':id')
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.objectivesService.delete(id);
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() data: ObjectiveDto) {
    return this.objectivesService.update(id, data);
  }

  @Get(':id/status')
  getStatusById(@Param('id', ParseUUIDPipe) id: string) {
    return this.objectivesService.getStatusById(id);
  }
}
