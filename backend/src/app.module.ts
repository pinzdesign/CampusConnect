import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { InstitutionsModule } from './institutions/institutions.module.js';
import { EducationsModule } from './educations/educations.module.js';

@Module({
  imports: [PrismaModule, InstitutionsModule, EducationsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
