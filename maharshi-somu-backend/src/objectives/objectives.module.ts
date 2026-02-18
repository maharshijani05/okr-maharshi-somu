import { Module } from '@nestjs/common';
import { ObjectivesService } from './objectives.service';
import { ObjectivesController } from './objectives.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { KeyResultsModule } from './key-results/key-results.module';
import { ObjectiveAiService } from './objective-ai.service';

@Module({
  controllers: [ObjectivesController],
  providers: [ObjectivesService, ObjectiveAiService],
  imports: [PrismaModule, KeyResultsModule],
  exports: [ObjectivesService, ObjectiveAiService],
})
export class ObjectivesModule {}
