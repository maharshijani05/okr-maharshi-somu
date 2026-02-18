import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ObjectivesModule } from './objectives/objectives.module';
import { PrismaModule } from './prisma/prisma.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [ConfigModule.forRoot(), ObjectivesModule, PrismaModule, AiModule],
})
export class AppModule {}
