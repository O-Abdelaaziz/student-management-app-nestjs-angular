import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterRequestDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'this field is required' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 3 characters' })
  @IsNotEmpty({ message: 'Password is required' })
  password: string;

  //   @IsEnum(UserRole, { message: 'Invalid user role specified' })
  //   role: UserRole = UserRole.STUDENT;
}
