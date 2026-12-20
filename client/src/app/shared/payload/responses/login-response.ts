export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface LoginResponse {
  token: string;
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
}
