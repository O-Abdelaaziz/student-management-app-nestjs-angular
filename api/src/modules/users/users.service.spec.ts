import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../db/prisma.service';
import { UserRole } from '../../generated/prisma/enums';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let usersService: UsersService;
  const userModel = {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    userModel.findUnique.mockReset();
    userModel.create.mockReset();
    userModel.update.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: { user: userModel },
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
  });

  describe('createUser', () => {
    it('creates the selected role with a hashed password and safe response', async () => {
      userModel.findUnique.mockResolvedValue(null);
      userModel.create.mockResolvedValue({
        id: 'user-id',
        email: 'alex@example.com',
        role: UserRole.TEACHER,
        isActive: true,
        firstName: 'Alex',
        lastName: 'Morgan',
        phone: null,
        bio: null,
        classroomId: null,
      });

      const result = await usersService.createUser({
        firstName: 'Alex',
        lastName: 'Morgan',
        email: ' Alex@Example.com ',
        password: 'secure-password',
        role: UserRole.TEACHER,
      });

      expect(userModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'alex@example.com',
            role: UserRole.TEACHER,
            password: expect.not.stringMatching('secure-password'),
          }),
          omit: { password: true },
        }),
      );
      expect(result).toEqual(
        expect.objectContaining({
          id: 'user-id',
          email: 'alex@example.com',
          role: UserRole.TEACHER,
          isActive: true,
        }),
      );
      expect(result).not.toHaveProperty('password');
    });

    it('rejects a duplicate email without creating a user', async () => {
      userModel.findUnique.mockResolvedValue({ id: 'existing-user' });

      await expect(
        usersService.createUser({
          email: 'existing@example.com',
          password: 'secure-password',
          role: UserRole.STUDENT,
        }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(userModel.create).not.toHaveBeenCalled();
    });
  });

  describe('changePassword', () => {
    it('clears the forced-change flag after a successful password update', async () => {
      userModel.findUnique.mockResolvedValue({
        password: await bcrypt.hash('initial-admin-password', 4),
      });
      userModel.update.mockResolvedValue({});

      await usersService.changePassword(
        {
          id: 'admin-id',
          email: 'admin@example.com',
          role: UserRole.ADMIN,
          isActive: true,
          mustChangePassword: true,
        },
        {
          currentPassword: 'initial-admin-password',
          newPassword: 'a-different-secure-password',
        },
      );

      expect(userModel.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'admin-id' },
          data: expect.objectContaining({
            mustChangePassword: false,
            password: expect.not.stringMatching('a-different-secure-password'),
          }),
        }),
      );
    });
  });

  describe('updateUserProfile', () => {
    it('persists nullable fields so users can clear their profile details', async () => {
      userModel.findUnique.mockResolvedValue({ id: 'student-id' });
      userModel.update.mockResolvedValue({
        id: 'student-id',
        firstName: null,
        lastName: null,
        phone: null,
        bio: null,
      });

      await usersService.updateUserProfile(
        {
          id: 'student-id',
          email: 'student@example.com',
          role: UserRole.STUDENT,
          isActive: true,
          mustChangePassword: false,
        },
        {
          firstName: null,
          lastName: null,
          phoneNumber: null,
          bio: null,
        },
      );

      expect(userModel.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'student-id' },
          data: {
            firstName: null,
            lastName: null,
            phone: null,
            bio: null,
          },
        }),
      );
    });
  });
});
