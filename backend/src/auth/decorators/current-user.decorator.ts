import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import type { JwtPayload } from '../interfaces/jwt-payload.interface.js';

export const CurrentUser = createParamDecorator(
  (
    data: unknown,
    context: ExecutionContext,
  ): JwtPayload => {
    const request = context.switchToHttp().getRequest<{
      user?: JwtPayload;
    }>();

    if (!request.user) {
      throw new UnauthorizedException();
    }

    return request.user;
  },
);