import {
  Injectable,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // USER REGISTRATION

  async register(dto: RegisterDto) {
    // Validate bcrypt password byte limit
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password must not exceed 72 UTF-8 bytes',
      );
    }

    // Validate educational community
    const community =
      await this.prisma.institution_educations.findUnique({
        where: {
          id: dto.institution_education_id,
        },
      });

    if (!community) {
      throw new BadRequestException(
        'Invalid educational community',
      );
    }

    // Check whether email is already registered
    const existingUser =
      await this.usersService.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException(
        'Email is already registered',
      );
    }

    // Hash password using bcrypt
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Create user
    try {
      return await this.usersService.create({
        name: dto.name,
        email: dto.email,
        password_hash: passwordHash,
        institution_education_id:
          dto.institution_education_id,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Email is already registered',
          );
        }

        if (error.code === 'P2003') {
          throw new BadRequestException(
            'Invalid educational community',
          );
        }
      }

      throw error;
    }
  }

  // USER LOGIN

  async login(dto: LoginDto) {
    // Validate bcrypt password byte limit
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // Retrieve user from PostgreSQL
    const user = await this.usersService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // Verify submitted password
    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.password_hash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // Create JWT payload
    const payload = {
      sub: user.id,
      institution_education_id:
        user.institution_education_id,
    };

    // Generate signed JWT
    const accessToken =
      await this.jwtService.signAsync(payload);

    // Return token and safe user information
    return {
      access_token: accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        institution_education_id:
          user.institution_education_id,
      },
    };
  }
}