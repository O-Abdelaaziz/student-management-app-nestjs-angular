import { IsNotEmpty, IsString } from 'class-validator';

export class AddStudentToClassroomDto {
  @IsString()
  @IsNotEmpty({ message: 'Classroom ID is required' })
  classroomId: string;

  @IsString()
  @IsNotEmpty({ message: 'User ID is required' })
  userId: string;
}