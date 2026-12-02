import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'CampusConnect API is running!';
  }

  async testDatabase() {
    const institutions = await this.prisma.institutions.count();

    return {
      status: 'connected',
      database: 'PostgreSQL',
      institutions,
    };
  }
}