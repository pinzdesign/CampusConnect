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
import { QueryPostsDto } from './dto/query-posts.dto.js';
import type { Prisma } from '../generated/prisma/client.js';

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

  async findAll(user: JwtPayload, query: QueryPostsDto) {
    const search = query.search;
    const sort = query.sort ?? 'date';

    const where: Prisma.postsWhereInput = {
      institution_education_id:
        user.institution_education_id,
    };

    // SEARCH

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          content: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    // SORTING

    let orderBy: Prisma.postsOrderByWithRelationInput[];

    switch (sort) {
      case 'name':
        orderBy = [
          { title: 'asc' },
          { id: 'desc' },
        ];
        break;

      case 'popularity':
        orderBy = [
          { post_likes: { _count: 'desc' } },
          { created_at: 'desc' },
          { id: 'desc' },
        ];
        break;

      case 'date':
      default:
        orderBy = [
          { created_at: 'desc' },
          { id: 'desc' },
        ];
        break;
    }

    // DATABASE QUERY

    const posts = await this.prisma.posts.findMany({
      where,
      orderBy,
      include: {
        users_posts_user_idTousers: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            post_likes: true,
            comments: true,
          },
        },
        post_likes: {
          where: {
            user_id: user.sub,
          },
          select: {
            user_id: true,
          },
        },
      },
      take: 50,
    });

    // FORMAT RESPONSE

    return posts.map(
      ({
        _count,
        post_likes,
        users_posts_user_idTousers,
        ...post
      }) => ({
        ...post,
        users: users_posts_user_idTousers,
        likes_count: _count.post_likes,
        comments_count: _count.comments,
        liked_by_me: post_likes.length > 0,
      }),
    );
  }

  // RETRIEVE INDIVIDUAL POST

  async findOne(id: number, user: JwtPayload) {
    const post = await this.prisma.posts.findFirst({
      where: {
        id,
        institution_education_id:
          user.institution_education_id,
      },
      include: {
        users_posts_user_idTousers: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            post_likes: true,
            comments: true,
          },
        },
        post_likes: {
          where: {
            user_id: user.sub,
          },
          select: {
            user_id: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const {
      _count,
      post_likes,
      users_posts_user_idTousers,
      ...data
    } = post;

    return {
      ...data,
      users: users_posts_user_idTousers,
      likes_count: _count.post_likes,
      comments_count: _count.comments,
      liked_by_me: post_likes.length > 0,
    };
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

  // LIKE POST

  async like(id: number, user: JwtPayload) {
    await this.findOne(id, user);

    await this.prisma.post_likes.createMany({
      data: [
        {
          user_id: user.sub,
          post_id: id,
        },
      ],
      skipDuplicates: true,
    });

    return {
      post_id: id,
      liked_by_me: true,
    };
  }

  // UNLIKE POST

  async unlike(id: number, user: JwtPayload) {
    await this.findOne(id, user);

    await this.prisma.post_likes.deleteMany({
      where: {
        user_id: user.sub,
        post_id: id,
      },
    });

    return {
      post_id: id,
      liked_by_me: false,
    };
  }
}