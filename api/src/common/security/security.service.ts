import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { StringValue } from 'ms';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class SecurityService {
  constructor(private readonly jwtService: JwtService) {}

  public generateToken(
    payload: JwtPayload,
    expiresIn: StringValue = '15m',
  ): string {
    return this.jwtService.sign(payload, { expiresIn });
  }

  public verifyToken(token: string): JwtPayload {
    try {
      return this.jwtService.verify<JwtPayload>(token);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token has expired');
      }
      throw new UnauthorizedException('Invalid token or credentials');
    }
  }
}
