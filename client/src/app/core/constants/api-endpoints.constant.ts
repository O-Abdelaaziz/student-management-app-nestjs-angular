import { environment } from '../../../environments/environment';

export const API_BASE_URL = `${environment.API_URL.replace(/\/+$/, '')}/api/v1`;

export const API_ENDPOINTS = {
  authentication: {
    register: `${API_BASE_URL}/authentication/register`,
    login: `${API_BASE_URL}/authentication/login`,
  },
  users: {
    base: `${API_BASE_URL}/users`,
    me: `${API_BASE_URL}/users/me`,
    changeMyPassword: `${API_BASE_URL}/users/me/password`,
  },
  classrooms: {
    base: `${API_BASE_URL}/classrooms`,
    assignTeacher: `${API_BASE_URL}/classrooms/assign-teacher`,
    assignStudent: `${API_BASE_URL}/classrooms/assign-student`,
    myStudents: `${API_BASE_URL}/classrooms/my-students`,
    myClassmates: `${API_BASE_URL}/classrooms/my-classmates`,
  },
  academics: {
    submitResults: `${API_BASE_URL}/academics/results`,
    myResults: `${API_BASE_URL}/academics/me`,
  },
} as const;