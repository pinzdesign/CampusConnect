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

    const [connection] = await this.prisma.$queryRaw<
      { database_user: string; database_name: string }[]
    >`
      SELECT
        current_user AS database_user,
        current_database() AS database_name
    `;

    return {
      status: 'connected',
      database: 'PostgreSQL',
      databaseName: connection.database_name,
      databaseUser: connection.database_user,
      institutions,
    };
  }
}