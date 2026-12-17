import { UserRole } from '../../generated/prisma/client';
import { PrismaService } from './../../db/prisma.service';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserProfileUpdateDto } from './dto/user-profile-update.dto';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthenticatedUser } from '../../common/security/interfaces/authenticated-request.interface';
@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  public async getUserProfile(currentUser: AuthenticatedUser) {
    const user = await this.prismaService.user.findUnique({
      where: { id: currentUser.id },
      omit: { password: true },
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

    return this.prismaService.user.update({
      where: { id: currentUser.id },
      omit: { password: true },
      data: {
        firstName: updateUserProfileDto.firstName,
        lastName: updateUserProfileDto.lastName,
        phone: updateUserProfileDto.phoneNumber,
        bio: updateUserProfileDto.bio,
      },
    });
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
      omit: { password: true },
      include: {
        classroom: true,
        results: true,
      },
    });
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
      data: { password: hashedPassword },
    });
  }
}
