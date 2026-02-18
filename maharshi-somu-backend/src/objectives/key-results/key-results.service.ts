import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { KeyResultNotFoundException } from './exceptions/key-result-not-found.exception';
import { ObjectiveNotFoundException } from '../exceptions/objective-not-found.exception';
import { CreateKeyResultDto } from '../dto/create-key-result.dto';
import { UpdateKeyResultDto } from './dto/update-key-result.dto';

@Injectable()
export class KeyResultsService {
  constructor(private readonly prismaService: PrismaService) {}

  async findById(id: string) {
    const keyResult = await this.prismaService.keyResult.findUnique({
      where: { id },
    });

    if (keyResult) {
      return keyResult;
    }

    throw new KeyResultNotFoundException(id);
  }

  async findAllByObjectiveId(objectiveId: string) {
    const objective = await this.prismaService.objective.findUnique({
      where: { id: objectiveId },
    });

    if (!objective) {
      throw new ObjectiveNotFoundException(objectiveId);
    }

    return this.prismaService.keyResult.findMany({
      where: { objectiveId },
    });
  }

  async create(objectiveId: string, data: CreateKeyResultDto) {
    const objective = await this.prismaService.objective.findUnique({
      where: { id: objectiveId },
    });

    if (!objective) {
      throw new ObjectiveNotFoundException(objectiveId);
    }

    return this.prismaService.keyResult.create({
      data: { ...data, objectiveId },
    });
  }

  async delete(id: string) {
    const keyResult = await this.prismaService.keyResult.delete({
      where: { id },
    });

    if (!keyResult) {
      throw new KeyResultNotFoundException(id);
    }

    return keyResult;
  }

  async update(id: string, data: UpdateKeyResultDto) {
    const keyResult = await this.prismaService.keyResult.update({
      where: { id },
      data,
    });

    if (!keyResult) {
      throw new KeyResultNotFoundException(id);
    }

    return keyResult;
  }
}
