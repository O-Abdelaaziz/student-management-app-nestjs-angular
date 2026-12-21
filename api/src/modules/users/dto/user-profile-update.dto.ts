import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UserProfileUpdateDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @IsOptional()
  @MaxLength(50)
  firstName?: string | null;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @IsOptional()
  @MaxLength(50)
  lastName?: string | null;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @IsOptional()
  @MaxLength(20)
  phoneNumber?: string | null;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @IsOptional()
  bio?: string | null;
}
