import { Test } from '@nestjs/testing';

import { PrismaService } from '../../prisma/prisma.service';
import { KeyResultsService } from './key-results.service';

import { KeyResultNotFoundException } from './exceptions/key-result-not-found.exception';
import { ObjectiveNotFoundException } from '../exceptions/objective-not-found.exception';

describe('KeyResultService', () => {
  let keyResultsService: KeyResultsService;

  const mockPrismaService = {
    keyResult: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    objective: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        KeyResultsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    keyResultsService = await module.resolve(KeyResultsService);
  });

  describe('findById', () => {
    it('should find a key result by id', async () => {
      const mockKeyResult = {
        id: '1',
        title: 'Key Result 1',
        description: 'Description 1',
        objectiveId: '1',
      };
      mockPrismaService.keyResult.findUnique.mockResolvedValue(mockKeyResult);

      const result = await keyResultsService.findById('1');

      expect(result).toBe(mockKeyResult);
      expect(mockPrismaService.keyResult.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw KeyResultNotFoundException if key result is not found', async () => {
      mockPrismaService.keyResult.findUnique.mockResolvedValue(null);

      await expect(keyResultsService.findById('wrong-id')).rejects.toThrow(
        KeyResultNotFoundException,
      );
    });
  });

  describe('findAllByObjectiveId', () => {
    it('should return all key results for a given objectiveId', async () => {
      const mockObjective = { id: '1', title: 'Objective 1' };
      const mockKeyResults = [
        {
          id: '1',
          title: 'Key Result 1',
          description: 'Description 1',
          objectiveId: '1',
        },
      ];

      mockPrismaService.objective.findUnique.mockResolvedValue(mockObjective);
      mockPrismaService.keyResult.findMany.mockResolvedValue(mockKeyResults);

      const result = await keyResultsService.findAllByObjectiveId('1');

      expect(result).toBe(mockKeyResults);
      expect(mockPrismaService.objective.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(mockPrismaService.keyResult.findMany).toHaveBeenCalledWith({
        where: { objectiveId: '1' },
      });
    });

    it('should throw ObjectiveNotFoundException if objective is not found', async () => {
      mockPrismaService.objective.findUnique.mockResolvedValue(null);

      await expect(
        keyResultsService.findAllByObjectiveId('wrong-id'),
      ).rejects.toThrow(ObjectiveNotFoundException);
    });
  });

  describe('create', () => {
    it('should create a key result', async () => {
      const mockKeyResult = {
        id: '1',
        title: 'Key Result 1',
        description: 'Description 1',
        objectiveId: '1',
      };
      const mockObjective = { id: '1', title: 'Objective 1' };

      mockPrismaService.objective.findUnique.mockResolvedValue(mockObjective);
      mockPrismaService.keyResult.create.mockResolvedValue(mockKeyResult);

      const result = await keyResultsService.create('1', {
        description: 'Description 1',
        progress: 0,
      });

      expect(result).toBe(mockKeyResult);
      expect(mockPrismaService.objective.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(mockPrismaService.keyResult.create).toHaveBeenCalledWith({
        data: {
          description: 'Description 1',
          objectiveId: '1',
          progress: 0,
        },
      });
    });

    it('should throw ObjectiveNotFoundException if objective is not found', async () => {
      mockPrismaService.objective.findUnique.mockResolvedValue(null);

      await expect(
        keyResultsService.create('wrong-id', {
          description: 'Description 1',
          progress: 0,
        }),
      ).rejects.toThrow(ObjectiveNotFoundException);
    });
  });

  describe('delete', () => {
    it('should delete a key result', async () => {
      const mockKeyResult = {
        id: '1',
        title: 'Key Result 1',
        description: 'Description 1',
        objectiveId: '1',
      };

      mockPrismaService.keyResult.delete.mockResolvedValue(mockKeyResult);

      const result = await keyResultsService.delete('1');

      expect(result).toBe(mockKeyResult);
      expect(mockPrismaService.keyResult.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw KeyResultNotFoundException if key result is not found', async () => {
      mockPrismaService.keyResult.delete.mockResolvedValue(null);

      await expect(keyResultsService.delete('wrong-id')).rejects.toThrow(
        KeyResultNotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a key result', async () => {
      const mockKeyResult = {
        id: '1',
        description: 'Description 1',
        progress: 0,
        objectiveId: '1',
      };

      mockPrismaService.keyResult.update.mockResolvedValue(mockKeyResult);

      const result = await keyResultsService.update('1', {
        description: 'Description 1',
        progress: 0,
      });

      expect(result).toBe(mockKeyResult);
      expect(mockPrismaService.keyResult.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          description: 'Description 1',
          progress: 0,
        },
      });
    });
  });
});
