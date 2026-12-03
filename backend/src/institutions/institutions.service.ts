import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class InstitutionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.institutions.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findEducations(id: number) {
    const institution = await this.prisma.institutions.findUnique({
      where: { id },
    });

    if (!institution) {
      throw new NotFoundException('Institution not found');
    }

    return this.prisma.institution_educations.findMany({
      where: {
        institution_id: id,
      },
      select: {
        id: true,
        educations: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        educations: {
          name: 'asc',
        },
      },
    });
  }
}