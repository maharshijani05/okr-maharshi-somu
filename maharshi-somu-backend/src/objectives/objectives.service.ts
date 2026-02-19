import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ObjectiveDto } from './dto/objective.dto';
import { ObjectiveNotFoundException } from './exceptions/objective-not-found.exception';
import { Prisma } from '../generated/prisma/client';

import { CreateObjectiveWithKeyResultsDto } from './dto/create-objective-with-key-results.dto';
import { KeyResult } from '../generated/prisma/browser';
import { ObjectiveStatusDto } from './dto/objective-status.dto';
import { ObjectiveAiService } from './objective-ai.service';

@Injectable()
export class ObjectivesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly objectiveAiService: ObjectiveAiService,
  ) {}

  getAll() {
    return this.prisma.objective.findMany({
      include: {
        keyResults: true,
      },
    });
  }

  async getById(id: string) {
    const objective = await this.prisma.objective.findUnique({
      where: { id },
      include: {
        keyResults: true,
      },
    });
    if (!objective) {
      throw new ObjectiveNotFoundException(id);
    }
    return objective;
  }

  create(data: ObjectiveDto) {
    return this.prisma.objective.create({ data });
  }

  async createWithKeyResults(data: CreateObjectiveWithKeyResultsDto) {
    const { keyResults, ...objectiveData } = data;
    const okr = await this.prisma.objective.create({
      data: {
        ...objectiveData,
        keyResults: {
          create: keyResults,
        },
      },
      include: {
        keyResults: true,
      },
    });
    const text = JSON.stringify(okr);
    const embeddings = await this.objectiveAiService.generateEmbedding(text);
    const vectorString = `[${embeddings!.join(',')}]`;
    await this.prisma.$executeRaw`
      INSERT INTO "OkrEmbedding" ("objectiveId", embedding)
      VALUES (${okr.id}, ${vectorString}::vector)
    `;
    return okr;
  }

  async delete(id: string) {
    try {
      return await this.prisma.objective.delete({ where: { id } });
    } catch (error) {
      console.log(error);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new ObjectiveNotFoundException(id);
      }
      throw error;
    }
  }

  async update(id: string, data: ObjectiveDto) {
    try {
      return await this.prisma.objective.update({ where: { id }, data });
    } catch (error) {
      console.log(error);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new ObjectiveNotFoundException(id);
      }
      throw error;
    }
  }

  async getStatusById(id: string) {
    const objective = await this.prisma.objective.findUnique({
      where: { id },
      include: {
        keyResults: true,
      },
    });

    if (!objective) {
      throw new ObjectiveNotFoundException(id);
    }

    return this.calculateObjectiveIsCompleted(objective.keyResults);
  }

  private calculateObjectiveIsCompleted(
    keyResults: KeyResult[],
  ): ObjectiveStatusDto {
    let isCompleted = true;
    let progress = 0;
    for (const keyResult of keyResults) {
      if (keyResult.progress < 100) {
        isCompleted = false;
      }
      progress += keyResult.progress;
    }
    progress = progress / (keyResults.length || 1);
    return {
      isCompleted: isCompleted,
      progress: progress,
    };
  }
}
