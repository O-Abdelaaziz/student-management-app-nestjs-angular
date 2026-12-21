import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../db/prisma.service';
import { AllowDuringForcedPasswordChange } from '../decorators/allow-during-forced-password-change.decorator';
import { SecurityService } from '../security/security.service';
import { AuthenticationGuard } from './authentication.guard';

class PasswordChangeHandler {
  @AllowDuringForcedPasswordChange()
  changePassword(): void {}
}

describe('AuthenticationGuard forced password change', () => {
  let guard: AuthenticationGuard;
  const userModel = { findUnique: jest.fn() };
  const securityService = {
    verifyToken: jest.fn().mockReturnValue({ sub: 'admin-id' }),
  };

  beforeEach(async () => {
    userModel.findUnique.mockReset().mockResolvedValue({
      id: 'admin-id',
      email: 'admin@example.com',
      role: 'ADMIN',
      isActive: true,
      mustChangePassword: true,
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthenticationGuard,
        Reflector,
        { provide: PrismaService, useValue: { user: userModel } },
        { provide: SecurityService, useValue: securityService },
      ],
    }).compile();

    guard = module.get<AuthenticationGuard>(AuthenticationGuard);
  });

  it('blocks protected routes while a password change is required', async () => {
    const handler = () => undefined;

    await expect(
      guard.canActivate(createContext(handler)),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows the explicitly marked password-change route', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      PasswordChangeHandler.prototype,
      'changePassword',
    )?.value;
    if (!handler) {
      throw new Error('Password-change handler metadata was not applied.');
    }

    await expect(guard.canActivate(createContext(handler))).resolves.toBe(true);
  });
});

function createContext(handler: Function): ExecutionContext {
  const request = {
    headers: { authorization: 'Bearer valid-token' },
  };

  return {
    getHandler: () => handler,
    getClass: () => PasswordChangeHandler,
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
}
