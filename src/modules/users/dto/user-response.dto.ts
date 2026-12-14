import { UserRole } from '../../../generated/prisma/enums';

export class UserResponse {
  id: number;
  email: string;
  role: UserRole;
  isActive: boolean;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  bio?: string | null;
  classroomId?: number | null;
}
