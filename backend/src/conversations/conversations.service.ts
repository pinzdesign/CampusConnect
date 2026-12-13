import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { ConversationsGateway } from './conversations.gateway.js';

@Injectable()
export class ConversationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly conversationsGateway:
        ConversationsGateway,
    ) {}

  // RETRIEVE USER'S CONVERSATIONS

  async findAll(user: JwtPayload) {
    const conversations =
      await this.prisma.conversations.findMany({
        where: {
          conversation_members: {
            some: {
              user_id: user.sub,
            },
          },
          users_conversations_user_one_idTousers: {
            institution_education_id:
              user.institution_education_id,
          },
          users_conversations_user_two_idTousers: {
            institution_education_id:
              user.institution_education_id,
          },
        },
        include: {
          conversation_members: {
            where: {
              user_id: {
                not: user.sub,
              },
            },
            include: {
              users: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: [
          { created_at: 'desc' },
          { id: 'desc' },
        ],
      });

    return conversations.map(
      ({ conversation_members, ...conversation }) => ({
        ...conversation,
        other_user:
          conversation_members[0]?.users ?? null,
      }),
    );
  }

  // VERIFY CONVERSATION ACCESS

  async findOne(id: number, user: JwtPayload) {
    const conversation =
      await this.prisma.conversations.findFirst({
        where: {
          id,
          conversation_members: {
            some: {
              user_id: user.sub,
            },
          },
          users_conversations_user_one_idTousers: {
            institution_education_id:
              user.institution_education_id,
          },
          users_conversations_user_two_idTousers: {
            institution_education_id:
              user.institution_education_id,
          },
        },
      });

    if (!conversation) {
      throw new NotFoundException(
        'Conversation not found',
      );
    }

    return conversation;
  }

  // CREATE CONVERSATION

  async create(
    dto: CreateConversationDto,
    user: JwtPayload,
  ) {
    if (dto.user_id === user.sub) {
      throw new BadRequestException(
        'You cannot start a conversation with yourself',
      );
    }

    const otherUser =
      await this.prisma.users.findFirst({
        where: {
          id: dto.user_id,
          institution_education_id:
            user.institution_education_id,
        },
        select: {
          id: true,
          name: true,
        },
      });

    if (!otherUser) {
      throw new NotFoundException(
        'Student not found',
      );
    }

    const userOneId = Math.min(
      user.sub,
      otherUser.id,
    );

    const userTwoId = Math.max(
      user.sub,
      otherUser.id,
    );

    const existing =
      await this.prisma.conversations.findFirst({
        where: {
          user_one_id: userOneId,
          user_two_id: userTwoId,
        },
      });

    if (existing) {
      return {
        ...existing,
        other_user: otherUser,
      };
    }

    try {
      const conversation =
        await this.prisma.$transaction(async (tx) => {
          const created =
            await tx.conversations.create({
              data: {
                user_one_id: userOneId,
                user_two_id: userTwoId,
              },
            });

          await tx.conversation_members.createMany({
            data: [
              {
                conversation_id: created.id,
                user_id: userOneId,
              },
              {
                conversation_id: created.id,
                user_id: userTwoId,
              },
            ],
          });

          return created;
        });

      return {
        ...conversation,
        other_user: otherUser,
      };
    } catch (error) {
      if (
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const existing =
          await this.prisma.conversations.findFirst({
            where: {
              user_one_id: userOneId,
              user_two_id: userTwoId,
            },
          });

        if (existing) {
          return {
            ...existing,
            other_user: otherUser,
          };
        }
      }

      throw error;
    }
  }

  // RETRIEVE MESSAGE HISTORY

  async findMessages(
    conversationId: number,
    user: JwtPayload,
  ) {
    await this.findOne(conversationId, user);

    return this.prisma.messages.findMany({
      where: {
        conversation_id: conversationId,
      },
      orderBy: [
        { created_at: 'asc' },
        { id: 'asc' },
      ],
    });
  }

  // SEND MESSAGE

  async createMessage(
  conversationId: number,
  dto: CreateMessageDto,
  user: JwtPayload,
  ) {
  const conversation = await this.findOne(
      conversationId,
      user,
  );

  const message =
      await this.prisma.messages.create({
      data: {
          conversation_id: conversationId,
          sender_id: user.sub,
          content: dto.content,
      },
      });

  this.conversationsGateway.emitMessage(
      message,
      conversation.user_one_id,
      conversation.user_two_id,
  );

  return message;
  }
}