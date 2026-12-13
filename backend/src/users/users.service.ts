import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // FIND USER BY EMAIL (INTERNAL)

  async findByEmail(email: string) {
    return this.prisma.users.findUnique({
      where: { email },
    });
  }

  // CREATE USER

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

  // RETRIEVE USER PROFILE

  async findById(id: number) {
    const user = await this.prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        institution_education_id: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // UPDATE USER PROFILE

  async update(id: number, dto: UpdateUserDto) {
    if (
      dto.name === undefined &&
      dto.email === undefined
    ) {
      throw new BadRequestException(
        'At least one field must be provided',
      );
    }

    try {
      return await this.prisma.users.update({
        where: { id },
        data: {
          ...(dto.name !== undefined
            ? { name: dto.name }
            : {}),
          ...(dto.email !== undefined
            ? { email: dto.email }
            : {}),
        },
        select: {
          id: true,
          name: true,
          email: true,
          institution_education_id: true,
          created_at: true,
          updated_at: true,
        },
      });
    } catch (error) {
      if (
        error instanceof
        Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Email is already registered',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException(
            'User not found',
          );
        }
      }

      throw error;
    }
  }

  // RETRIEVE STUDENTS IN THE SAME COMMUNITY

  async findCommunityUsers(user: JwtPayload) {
    return this.prisma.users.findMany({
      where: {
        institution_education_id:
          user.institution_education_id,
        id: {
          not: user.sub,
        },
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: [
        { name: 'asc' },
        { id: 'asc' },
      ],
    });
  }
}