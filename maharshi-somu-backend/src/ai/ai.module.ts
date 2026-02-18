import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { ObjectivesModule } from '../objectives/objectives.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  controllers: [AiController],
  providers: [AiService],
  imports: [ObjectivesModule, PrismaModule],
})
export class AiModule {}
