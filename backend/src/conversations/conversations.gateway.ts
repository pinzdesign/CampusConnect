import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

interface SocketUser extends JwtPayload {
  exp: number;
}

interface MessageEvent {
  id: number;
  conversation_id: number;
  sender_id: number;
  content: string;
  created_at: Date;
}

@WebSocketGateway({
  cors: {
    origin:
      process.env.FRONTEND_URL ||
      'http://localhost:5173',
  },
})
export class ConversationsGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(
    ConversationsGateway.name,
  );

  private readonly expiryTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();

  constructor(
    private readonly jwtService: JwtService,
  ) {}

  // AUTHENTICATE SOCKET CONNECTION

  afterInit(server: Server) {
    server.use(async (client, next) => {
      try {
        const token = client.handshake.auth?.token;

        if (
          typeof token !== 'string' ||
          !token
        ) {
          return next(
            new Error('Unauthorized'),
          );
        }

        const user =
          await this.jwtService.verifyAsync<SocketUser>(
            token,
            {
              algorithms: ['HS256'],
            },
          );

        if (
          !Number.isInteger(user.sub) ||
          user.sub < 1 ||
          !Number.isInteger(
            user.institution_education_id,
          ) ||
          user.institution_education_id < 1 ||
          !Number.isInteger(user.exp) ||
          user.exp * 1000 <= Date.now()
        ) {
          return next(
            new Error('Unauthorized'),
          );
        }

        client.data.user = user;

        next();
      } catch {
        next(new Error('Unauthorized'));
      }
    });

    this.logger.log(
      'Conversations gateway initialized',
    );
  }

  // HANDLE CONNECTION

  async handleConnection(client: Socket) {
    const user = client.data.user as SocketUser;

    if (!user) {
      client.disconnect(true);
      return;
    }

    const remainingTime =
      user.exp * 1000 - Date.now();

    if (remainingTime <= 0) {
      client.disconnect(true);
      return;
    }

    await client.join(`user:${user.sub}`);

    if (!client.connected) {
      return;
    }

    const timer = setTimeout(() => {
      client.disconnect(true);
    }, remainingTime);

    this.expiryTimers.set(client.id, timer);

    this.logger.log(
      `User ${user.sub} connected`,
    );
  }

  // HANDLE DISCONNECTION

  handleDisconnect(client: Socket) {
    const timer = this.expiryTimers.get(
      client.id,
    );

    if (timer) {
      clearTimeout(timer);
      this.expiryTimers.delete(client.id);
    }

    const user = client.data.user as
      | SocketUser
      | undefined;

    if (user) {
      this.logger.log(
        `User ${user.sub} disconnected`,
      );
    }
  }

  // DELIVER MESSAGE TO BOTH PARTICIPANTS

  emitMessage(
    message: MessageEvent,
    userOneId: number,
    userTwoId: number,
  ) {
    this.server
      .to([
        `user:${userOneId}`,
        `user:${userTwoId}`,
      ])
      .emit('message:new', message);
  }
}