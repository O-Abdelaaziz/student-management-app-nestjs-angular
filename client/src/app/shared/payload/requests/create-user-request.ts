import { UserRole } from '../responses/login-response';

export interface CreateUserRequest {
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
  role: UserRole;
}
