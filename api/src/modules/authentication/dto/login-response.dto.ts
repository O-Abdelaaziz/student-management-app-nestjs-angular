import { UserRole } from '../../../generated/prisma/enums.js';

export class LoginResponseDto {
  token: string;
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
}
