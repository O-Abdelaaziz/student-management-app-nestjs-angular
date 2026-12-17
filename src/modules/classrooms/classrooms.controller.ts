import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthenticationGuard } from '../../common/guards/authentication.guard';
import { UserRole } from '../../generated/prisma/enums';
import { UserResponse } from '../users/dto/user-response.dto';
import { ClassroomsService } from './classrooms.service';
import type { AuthenticatedUser } from '../../common/security/interfaces/authenticated-request.interface';
import {
  AddStudentToClassroomDto,
  AssignTeacherRequest,
  ClassroomCreateDto,
  ClassroomResponseDto,
  ClassroomUpdateDto,
} from './dto';

@Controller('classrooms')
@UseGuards(AuthenticationGuard)
export class ClassroomsController {
  constructor(private readonly classroomsService: ClassroomsService) {}

  @Post()
  @ResponseMessage('Classroom created successfully')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  createClassroom(
    @Body() body: ClassroomCreateDto,
  ): Promise<ClassroomResponseDto> {
    return this.classroomsService.createClassroom(body);
  }

  @Put()
  @ResponseMessage('Classroom updated successfully')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  editClassroom(
    @Body() body: ClassroomUpdateDto,
  ): Promise<ClassroomResponseDto> {
    return this.classroomsService.updateClassroom(body);
  }

  @Get()
  @ResponseMessage('Classrooms retrieved successfully')
  getAllClassrooms(): Promise<ClassroomResponseDto[]> {
    return this.classroomsService.getClassrooms();
  }

  @Post('assign-teacher')
  @ResponseMessage('Teacher assigned to classroom successfully')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  assignTeacher(
    @Body() body: AssignTeacherRequest,
  ): Promise<ClassroomResponseDto> {
    return this.classroomsService.assignTeacherToClassroom(
      body.classroomId,
      body.teacherId,
    );
  }

  @Post('assign-student')
  @ResponseMessage('Student assigned to classroom successfully')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  assignStudentAClassroom(
    @Body() body: AddStudentToClassroomDto,
  ): Promise<UserResponse> {
    return this.classroomsService.assignStudentToClassroom(body);
  }

  @Get('my-students')
  @ResponseMessage("Teacher's students retrieved successfully.")
  @Roles(UserRole.TEACHER)
  getMyStudents(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<UserResponse[]> {
    return this.classroomsService.getMyStudents(currentUser.id);
  }

  @Get('my-classmates')
  @ResponseMessage('Classmates retrieved successfully')
  @Roles(UserRole.STUDENT)
  getMyClassmatesData(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<UserResponse[]> {
    return this.classroomsService.getMyClassmates(currentUser);
  }
}
