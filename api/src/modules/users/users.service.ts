import { UserRole } from '../../generated/prisma/client';
import { PrismaService } from './../../db/prisma.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserProfileUpdateDto } from './dto/user-profile-update.dto';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthenticatedUser } from '../../common/security/interfaces/authenticated-request.interface';
import { CreateUserDto } from './dto/create-user.dto';
import { Prisma } from '../../generated/prisma/client';
import { UserResponse } from './dto/user-response.dto';
@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  public async getUserProfile(currentUser: AuthenticatedUser) {
    const user = await this.prismaService.user.findUnique({
      where: { id: currentUser.id },
      omit: { password: true, mustChangePassword: true },
      include: { classroom: true, results: true },
    });

    if (!user) {
      throw new NotFoundException('User record not found');
    }

    return user;
  }

  public async updateUserProfile(
    currentUser: AuthenticatedUser,
    updateUserProfileDto: UserProfileUpdateDto,
  ) {
    const user = await this.prismaService.user.findUnique({
      where: { id: currentUser.id },
    });

    if (!user) {
      throw new NotFoundException('User record not found');
    }

    try {
      return await this.prismaService.user.update({
        where: { id: currentUser.id },
        omit: { password: true, mustChangePassword: true },
        data: {
          firstName: updateUserProfileDto.firstName,
          lastName: updateUserProfileDto.lastName,
          phone: updateUserProfileDto.phoneNumber,
          bio: updateUserProfileDto.bio,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Phone number is already in use.');
      }

      throw error;
    }
  }

  public async getAllUsers(role?: string) {
    let resolvedRole: UserRole | undefined;

    if (role) {
      const normalizedRole = role.toUpperCase() as UserRole;

      if (!Object.values(UserRole).includes(normalizedRole)) {
        throw new BadRequestException(`Invalid role: ${role}`);
      }

      resolvedRole = normalizedRole;
    }

    return this.prismaService.user.findMany({
      where: resolvedRole ? { role: resolvedRole } : undefined,
      omit: { password: true, mustChangePassword: true },
      include: {
        classroom: true,
        results: true,
      },
    });
  }

  public async createUser(dto: CreateUserDto): Promise<UserResponse> {
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.prismaService.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const password = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.prismaService.user.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          email,
          password,
          role: dto.role,
        },
        omit: { password: true },
      });

      return {
        id: user.id,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phone,
        bio: user.bio,
        classroomId: user.classroomId,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }

      throw error;
    }
  }

  public async changePassword(
    currentUser: AuthenticatedUser,
    dto: ChangePasswordDto,
  ): Promise<void> {
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from your current password',
      );
    }

    const user = await this.prismaService.user.findUnique({
      where: { id: currentUser.id },
    });

    if (!user) {
      throw new NotFoundException('User record not found');
    }

    const isMatch = await bcrypt.compare(dto.currentPassword, user.password);

    if (!isMatch) {
      throw new UnauthorizedException(
        'Current password provided is incorrect.',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    await this.prismaService.user.update({
      where: { id: currentUser.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });
  }
}
