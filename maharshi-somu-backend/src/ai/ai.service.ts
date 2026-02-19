import { Injectable } from '@nestjs/common';
import { ObjectivesService } from '../objectives/objectives.service';
import { ObjectiveAiService } from '../objectives/objective-ai.service';

@Injectable()
export class AiService {
  constructor(
    private readonly objectiveService: ObjectivesService,
    private readonly objectiveAiService: ObjectiveAiService,
  ) {}

  async askAi(query: string) {
    const data = await this.objectiveService.getAll();
    return this.objectiveAiService.getResponse(query, data);
  }




}