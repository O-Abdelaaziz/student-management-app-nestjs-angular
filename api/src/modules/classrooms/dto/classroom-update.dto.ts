import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ClassroomUpdateDto {
  @IsString()
  @IsNotEmpty({ message: 'Classroom ID is required' })
  id: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Classroom name is required' })
  @MaxLength(100)
  name: string;
}

export class AssignTeacherRequest {
  @IsString()
  @IsNotEmpty({ message: 'Classroom ID is required' })
  classroomId: string;

  @IsString()
  @IsNotEmpty({ message: 'Teacher ID is required' })
  teacherId: string;
}
