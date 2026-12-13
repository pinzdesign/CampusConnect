import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PostsService } from '../posts/posts.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly postsService: PostsService,
  ) {}

  // RETRIEVE COMMENTS

  async findAll(postId: number, user: JwtPayload) {
    await this.postsService.findOne(postId, user);

    return this.prisma.comments.findMany({
      where: {
        post_id: postId,
      },
      orderBy: [
        { created_at: 'asc' },
        { id: 'asc' },
      ],
      include: {
        users: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // CREATE COMMENT

  async create(
    postId: number,
    dto: CreateCommentDto,
    user: JwtPayload,
  ) {
    await this.postsService.findOne(postId, user);

    return this.prisma.comments.create({
      data: {
        content: dto.content,
        post_id: postId,
        user_id: user.sub,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // RETRIEVE INDIVIDUAL COMMENT

  async findOne(id: number, user: JwtPayload) {
    const comment = await this.prisma.comments.findFirst({
      where: {
        id,
        posts: {
          institution_education_id:
            user.institution_education_id,
        },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  // UPDATE COMMENT

  async update(
    id: number,
    dto: UpdateCommentDto,
    user: JwtPayload,
  ) {
    const comment = await this.findOne(id, user);

    if (comment.user_id !== user.sub) {
      throw new ForbiddenException(
        'You can only edit your own comments',
      );
    }

    const result = await this.prisma.comments.updateMany({
      where: {
        id,
        user_id: user.sub,
        posts: {
          institution_education_id:
            user.institution_education_id,
        },
      },
      data: {
        content: dto.content,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Comment not found');
    }

    return this.findOne(id, user);
  }

  // DELETE COMMENT

  async remove(id: number, user: JwtPayload) {
    const comment = await this.findOne(id, user);

    if (comment.user_id !== user.sub) {
      throw new ForbiddenException(
        'You can only delete your own comments',
      );
    }

    const result = await this.prisma.comments.deleteMany({
      where: {
        id,
        user_id: user.sub,
        posts: {
          institution_education_id:
            user.institution_education_id,
        },
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Comment not found');
    }

    return {
      message: 'Comment deleted successfully',
      id,
    };
  }
}