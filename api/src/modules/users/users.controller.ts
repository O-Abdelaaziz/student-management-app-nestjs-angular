import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../generated/prisma/client';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { UserProfileUpdateDto } from './dto/user-profile-update.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import type { AuthenticatedUser } from '../../common/security/interfaces/authenticated-request.interface';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponse } from './dto/user-response.dto';
import { AllowDuringForcedPasswordChange } from '../../common/decorators/allow-during-forced-password-change.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ResponseMessage('Profile retrieved successfully')
  getProfile(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.usersService.getUserProfile(currentUser);
  }

  @Patch('me')
  @ResponseMessage('Profile updated successfully')
  updateProfile(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() dto: UserProfileUpdateDto,
  ) {
    return this.usersService.updateUserProfile(currentUser, dto);
  }

  @Patch('me/password')
  @AllowDuringForcedPasswordChange()
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Password changed successfully')
  changePassword(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changePassword(currentUser, dto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ResponseMessage('Users retrieved successfully')
  getAllUsers(@Query('role') role?: string) {
    return this.usersService.getAllUsers(role);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ResponseMessage('User created successfully')
  createUser(@Body() dto: CreateUserDto): Promise<UserResponse> {
    return this.usersService.createUser(dto);
  }
}
