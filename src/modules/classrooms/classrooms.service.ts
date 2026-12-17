import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Classroom, User, UserRole } from '../../generated/prisma/client';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../db/prisma.service';
import {
  AddStudentToClassroomDto,
  ClassroomCreateDto,
  ClassroomUpdateDto,
} from './dto';
import { AuthenticatedUser } from '../../common/security/interfaces/authenticated-request.interface';

@Injectable()
export class ClassroomsService {
  constructor(private readonly prisma: PrismaService) {}

  async createClassroom(dto: ClassroomCreateDto): Promise<Classroom> {
    const name = dto.name.trim();

    try {
      return await this.prisma.classroom.create({
        data: { name },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Classroom with name '${name}' already exists.`,
        );
      }

      throw error;
    }
  }

  async updateClassroom(dto: ClassroomUpdateDto): Promise<Classroom> {
    const name = dto.name.trim();

    try {
      return await this.prisma.classroom.update({
        where: { id: dto.id },
        data: { name },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Classroom not found.');
        }

        if (error.code === 'P2002') {
          throw new ConflictException(
            `Classroom with name '${name}' already exists.`,
          );
        }
      }

      throw error;
    }
  }

  async getClassrooms(): Promise<Classroom[]> {
    return this.prisma.classroom.findMany();
  }

  async assignTeacherToClassroom(
    classroomId: string,
    teacherId: string,
  ): Promise<Classroom> {
    return this.prisma.$transaction(async (tx) => {
      const teacher = await tx.user.findUnique({
        where: { id: teacherId },
        select: { id: true, role: true },
      });

      if (!teacher) {
        throw new NotFoundException('Teacher not found.');
      }

      if (teacher.role !== UserRole.TEACHER) {
        throw new BadRequestException('User must be a teacher.');
      }

      const classroom = await tx.classroom.findUnique({
        where: { id: classroomId },
        select: { id: true, teacherId: true },
      });

      if (!classroom) {
        throw new NotFoundException('Classroom not found.');
      }

      if (classroom.teacherId && classroom.teacherId !== teacherId) {
        throw new ConflictException('Classroom already has a teacher.');
      }

      await tx.classroom.updateMany({
        where: { teacherId, id: { not: classroomId } },
        data: { teacherId: null },
      });

      return tx.classroom.update({
        where: { id: classroomId },
        data: { teacherId },
      });
    });
  }

  async assignStudentToClassroom(body: AddStudentToClassroomDto) {
    const student = await this.prisma.user.findUnique({
      where: { id: body.userId },
      select: { id: true, role: true },
    });

    if (!student) {
      throw new NotFoundException('Student not found.');
    }

    if (student.role !== UserRole.STUDENT) {
      throw new BadRequestException('User must be a student.');
    }

    const classroom = await this.prisma.classroom.findUnique({
      where: { id: body.classroomId },
      select: { id: true },
    });

    if (!classroom) {
      throw new NotFoundException('Classroom not found.');
    }

    return this.prisma.user.update({
      where: { id: body.userId },
      data: { classroomId: body.classroomId },
      omit: { password: true },
      include: { classroom: true, results: true },
    });
  }

  async getMyStudents(teacherId: string) {
    return this.prisma.user.findMany({
      where: { classroom: { is: { teacherId } } },
      omit: { password: true },
      include: { classroom: true, results: true },
    });
  }

  async getMyClassmates(currentUser: AuthenticatedUser) {
    const user = await this.prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { classroomId: true },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (!user.classroomId) {
      throw new NotFoundException('You are not enrolled in a classroom.');
    }

    return this.prisma.user.findMany({
      where: {
        classroomId: user.classroomId,
        NOT: { id: currentUser.id },
      },
      omit: { password: true },
      include: { classroom: true, results: true },
    });
  }
}
