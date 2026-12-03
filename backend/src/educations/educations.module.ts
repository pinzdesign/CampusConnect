import { Module } from '@nestjs/common';
import { EducationsController } from './educations.controller.js';
import { EducationsService } from './educations.service.js';

@Module({
  controllers: [EducationsController],
  providers: [EducationsService],
})
export class EducationsModule {}