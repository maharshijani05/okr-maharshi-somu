import { NotFoundException } from '@nestjs/common';

export class ObjectiveNotFoundException extends NotFoundException {
  constructor(objectiveId: string) {
    super(`Objective with ID ${objectiveId} not found`);
  }
}
