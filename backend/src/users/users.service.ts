import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.users.findUnique({
      where: { email },
    });
  }

  async create(data: {
    name: string;
    email: string;
    password_hash: string;
    institution_education_id: number;
  }) {
    return this.prisma.users.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        institution_education_id: true,
        created_at: true,
      },
    });
  }
}