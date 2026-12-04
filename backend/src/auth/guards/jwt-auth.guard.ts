import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { JwtPayload } from '../interfaces/jwt-payload.interface.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request = context.switchToHttp().getRequest<
      Request & { user?: JwtPayload }
    >();

    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException(
        'Authentication token is missing',
      );
    }

    try {
      const payload =
        await this.jwtService.verifyAsync<JwtPayload>(
          token,
          {
            algorithms: ['HS256'],
          },
        );

      // Validate required JWT claims
      if (
        !Number.isInteger(payload.sub) ||
        payload.sub <= 0 ||
        !Number.isInteger(
          payload.institution_education_id,
        ) ||
        payload.institution_education_id <= 0 ||
        !Number.isInteger(payload.exp)
      ) {
        throw new UnauthorizedException();
      }

      // Attach verified user identity to the request
      request.user = payload;
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired authentication token',
      );
    }

    return true;
  }

  private extractTokenFromHeader(
    request: Request,
  ): string | undefined {
    const [type, token, extra] =
      request.headers.authorization?.split(' ') ?? [];

    return type?.toLowerCase() === 'bearer' &&
      token &&
      !extra
      ? token
      : undefined;
  }
}