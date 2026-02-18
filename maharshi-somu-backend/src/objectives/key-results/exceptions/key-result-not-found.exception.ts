import { NotFoundException } from '@nestjs/common';

export class KeyResultNotFoundException extends NotFoundException {
  constructor(keyResultId: string) {
    super(`Key Result with ID ${keyResultId} not found`);
  }
}
