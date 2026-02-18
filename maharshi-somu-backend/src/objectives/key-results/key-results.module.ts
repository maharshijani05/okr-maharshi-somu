import { Module } from '@nestjs/common';
import { KeyResultsService } from './key-results.service';
import { KeyResultsController } from './key-results.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [KeyResultsController],
  providers: [KeyResultsService],
  imports: [PrismaModule],
})
export class KeyResultsModule {}
