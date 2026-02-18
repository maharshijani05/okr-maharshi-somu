import { PrismaService } from '../prisma/prisma.service';
import { ObjectivesService } from './objectives.service';
import { Test } from '@nestjs/testing';

describe('ObjectivesService', () => {
  let objectivesService: ObjectivesService;

  const mockPrismaService = {
    objective: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ObjectivesService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    objectivesService = await module.resolve(ObjectivesService);
  });

  const getMockedObjectiveByProgress = (progress: number[]) => {
    return {
      id: '1',
      title: 'Objective 1',
      description: 'Description 1',
      keyResults: progress.map((progress) => ({
        id: '1',
        title: 'Key Result 1',
        progress: progress,
        objectiveId: '1',
      })),
    };
  };

  describe('getStatusById', () => {
    it.each([
      {
        title: '[100, 100]',
        objective: getMockedObjectiveByProgress([100, 100]),
        expected: { isCompleted: true, progress: 100 },
      },
      {
        title: '[100]',
        objective: getMockedObjectiveByProgress([100]),
        expected: { isCompleted: true, progress: 100 },
      },
      {
        title: '[]',
        objective: getMockedObjectiveByProgress([]),
        expected: { isCompleted: true, progress: 0 },
      },
      {
        title: '[100, 50]',
        objective: getMockedObjectiveByProgress([100, 50]),
        expected: { isCompleted: false, progress: 75 },
      },
    ])(
      'should return $expected if objective is $title',
      async ({ objective, expected }) => {
        mockPrismaService.objective.findUnique.mockResolvedValue(objective);

        const result = await objectivesService.getStatusById('1');

        expect(result).toEqual(expected);
      },
    );
  });
});
