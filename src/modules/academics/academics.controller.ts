import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AcademicsService } from './academics.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { AcademicCreateDto } from './dto/acadimic-create.dto';
import { UserRole } from '../../generated/prisma/enums';
import { AcademicResultResponse } from './dto/academic-result.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import type { AuthenticatedUser } from '../../common/security/interfaces/authenticated-request.interface';

@Controller('academics')
export class AcademicsController {
  constructor(private readonly academicService: AcademicsService) {}

  @Post('results')
  @ResponseMessage('Academic result saved successfully')
  @Roles(UserRole.TEACHER)
  @HttpCode(HttpStatus.OK)
  createAcademicResult(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: AcademicCreateDto,
  ): Promise<AcademicResultResponse> {
    return this.academicService.createAcademicResult(currentUser.id, body);
  }

  @Get('me')
  @ResponseMessage('Your academic results retrieved successfully')
  @Roles(UserRole.STUDENT)
  getMyResults(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<AcademicResultResponse[]> {
    return this.academicService.getMyResults(currentUser.id);
  }
}
