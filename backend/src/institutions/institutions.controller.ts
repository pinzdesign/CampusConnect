import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';

@Controller('institutions')
export class InstitutionsController {
  constructor(
    private readonly institutionsService: InstitutionsService,
  ) {}

  @Get()
  findAll() {
    return this.institutionsService.findAll();
  }

  @Get(':id/educations')
  findEducations(@Param('id', ParseIntPipe) id: number) {
    return this.institutionsService.findEducations(id);
  }
}