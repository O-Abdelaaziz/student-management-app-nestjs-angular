import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { LoginRequestDto, LoginResponseDto, RegisterRequestDto } from './dto';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../../generated/prisma/enums';
import { SecurityService } from '../../common/security/security.service';
import { User } from '../../generated/prisma/client';
@Injectable()
export class AuthenticationService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly securityService: SecurityService,
  ) {}

  public async register(
    registerRequestDto: RegisterRequestDto,
  ): Promise<LoginResponseDto> {
    const email = registerRequestDto.email.toLocaleLowerCase().trim();

    const existingUser = await this.prismaService.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }
    const hashedPassword = await bcrypt.hash(registerRequestDto.password, 10);

    const user = await this.prismaService.user.create({
      data: {
        firstName: registerRequestDto.firstName?.trim(),
        lastName: registerRequestDto.lastName?.trim(),
        email: email,
        password: hashedPassword,
        role: UserRole.STUDENT,
      },
    });

    return this.buildAuthenticationResponse(user);
  }

  public async login(
    loginRequestDto: LoginRequestDto,
  ): Promise<LoginResponseDto> {
    const user = await this.prismaService.user.findUnique({
      where: { email: loginRequestDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(
      loginRequestDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        'User account is inactive. Please contact support',
      );
    }

    return this.buildAuthenticationResponse(user);
  }

  private buildAuthenticationResponse(user: User): LoginResponseDto {
    const token = this.securityService.generateToken({
      sub: String(user.id),
      email: user.email,
      role: user.role,
    });

    return {
      token,
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    };
  }
}
