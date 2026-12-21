import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { SecurityService } from '../security/security.service';
import { PrismaService } from '../../db/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { UserRole } from '../../generated/prisma/enums';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuthenticatedRequest } from '../security/interfaces/authenticated-request.interface';
import { ALLOW_DURING_FORCED_PASSWORD_CHANGE } from '../decorators/allow-during-forced-password-change.decorator';

// export interface AuthenticatedUser {
//   id: string;
//   email: string;
//   role: UserRole;
//   isActive: boolean;
// }

// export interface AuthenticatedRequest extends Request {
//   user: AuthenticatedUser;
// }

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly securityService: SecurityService,
    private readonly prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Authentication token is missing');
    }

    const payload = this.securityService.verifyToken(token);

    const user = await this.prismaService.user.findUnique({
      where: { id: String(payload.sub) },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        mustChangePassword: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User account no longer exists');
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        'User account is inactive. Please contact support',
      );
    }

    request.user = user;

    const canChangePassword = this.reflector.getAllAndOverride<boolean>(
      ALLOW_DURING_FORCED_PASSWORD_CHANGE,
      [context.getHandler(), context.getClass()],
    );
    if (user.mustChangePassword && !canChangePassword) {
      throw new ForbiddenException(
        'Change your password before using this account.',
      );
    }

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (requiredRoles && !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        'You do not have permission to perform this action',
      );
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
