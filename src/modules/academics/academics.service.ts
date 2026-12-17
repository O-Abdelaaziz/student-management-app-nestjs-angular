import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '../../generated/prisma/enums';
import { PrismaService } from '../../db/prisma.service';
import { AcademicCreateDto } from './dto/acadimic-create.dto';
import { AcademicResult } from '../../generated/prisma/client';
import { AcademicResultResponse } from './dto/academic-result.dto';

@Injectable()
export class AcademicsService {
  constructor(private readonly prisma: PrismaService) {}

  private toResponse(result: AcademicResult): AcademicResultResponse {
    return {
      id: result.id,
      studentId: result.studentId,
      term: result.term,
      academicYear: result.academicYear,
      grades: result.grades,
    };
  }

  async createAcademicResult(
    teacherId: string,
    dto: AcademicCreateDto,
  ): Promise<AcademicResultResponse> {
    const student = await this.prisma.user.findUnique({
      where: { id: dto.studentId },
      select: {
        id: true,
        role: true,
        classroom: { select: { teacherId: true } },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found.');
    }

    if (student.role !== UserRole.STUDENT) {
      throw new ForbiddenException('Academic results can only be recorded for students.');
    }

    if (student.classroom?.teacherId !== teacherId) {
      throw new ForbiddenException(
        'You can only submit results for students in your managed classroom.',
      );
    }

    const result = await this.prisma.academicResult.upsert({
      where: {
        studentId_term_academicYear: {
          studentId: dto.studentId,
          term: dto.term,
          academicYear: dto.academicYear,
        },
      },
      update: { grades: dto.grades },
      create: {
        studentId: dto.studentId,
        term: dto.term,
        academicYear: dto.academicYear,
        grades: dto.grades,
      },
    });

    return this.toResponse(result);
  }

  async getMyResults(
    studentId: string,
  ): Promise<AcademicResultResponse[]> {
    const results = await this.prisma.academicResult.findMany({
      where: { studentId },
    });

    return results.map((result) => this.toResponse(result));
  }
}
