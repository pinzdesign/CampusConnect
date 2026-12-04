import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // CREATE POST

  async create(dto: CreatePostDto, user: JwtPayload) {
    return this.prisma.posts.create({
      data: {
        title: dto.title,
        content: dto.content,
        user_id: user.sub,
        institution_education_id:
          user.institution_education_id,
      },
    });
  }

  // RETRIEVE COMMUNITY FEED

  async findAll(user: JwtPayload) {
    return this.prisma.posts.findMany({
      where: {
        institution_education_id:
          user.institution_education_id,
      },
      orderBy: [
        { created_at: 'desc' },
        { id: 'desc' },
      ],
      take: 50,
    });
  }

  // RETRIEVE INDIVIDUAL POST

  async findOne(id: number, user: JwtPayload) {
    const post = await this.prisma.posts.findFirst({
      where: {
        id,
        institution_education_id:
          user.institution_education_id,
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  // UPDATE POST

  async update(
    id: number,
    dto: UpdatePostDto,
    user: JwtPayload,
  ) {
    if (
      dto.title === undefined &&
      dto.content === undefined
    ) {
      throw new BadRequestException(
        'At least one field must be provided',
      );
    }

    const post = await this.findOne(id, user);

    if (post.user_id !== user.sub) {
      throw new ForbiddenException(
        'You can only edit your own posts',
      );
    }

    const result = await this.prisma.posts.updateMany({
      where: {
        id,
        user_id: user.sub,
        institution_education_id:
          user.institution_education_id,
      },
      data: {
        ...(dto.title !== undefined
          ? { title: dto.title }
          : {}),
        ...(dto.content !== undefined
          ? { content: dto.content }
          : {}),
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Post not found');
    }

    return this.findOne(id, user);
  }

  // DELETE POST

  async remove(id: number, user: JwtPayload) {
    const post = await this.findOne(id, user);

    if (post.user_id !== user.sub) {
      throw new ForbiddenException(
        'You can only delete your own posts',
      );
    }

    const result = await this.prisma.posts.deleteMany({
      where: {
        id,
        user_id: user.sub,
        institution_education_id:
          user.institution_education_id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Post not found');
    }

    return {
      message: 'Post deleted successfully',
      id,
    };
  }
}