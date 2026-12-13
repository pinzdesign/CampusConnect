import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { CreateMessageDto } from './dto/create-message.dto.js';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(
    private readonly conversationsService:
      ConversationsService,
  ) {}

  @Get()
  findAll(
    @CurrentUser() user: JwtPayload,
  ) {
    return this.conversationsService.findAll(user);
  }

  @Post()
  create(
    @Body() dto: CreateConversationDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.conversationsService.create(dto, user);
  }

  @Get(':id/messages')
  findMessages(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.conversationsService.findMessages(
      id,
      user,
    );
  }

  @Post(':id/messages')
  createMessage(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateMessageDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.conversationsService.createMessage(
      id,
      dto,
      user,
    );
  }
}