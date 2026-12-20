import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_ENDPOINTS } from '../../core/constants/api-endpoints.constant';
import { ChangePasswordRequest } from '../payload/requests/change-password-request';
import { CreateUserRequest } from '../payload/requests/create-user-request';
import { UserProfileUpdateRequest } from '../payload/requests/user-profile-update-request';
import { ApiResponse } from '../payload/responses/api-response';
import { UserResponse } from '../payload/responses/user-response';
import { UserRole } from '../payload/responses/login-response';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _httpClient = inject(HttpClient);

  async getMyProfile(): Promise<UserResponse> {
    const response = await firstValueFrom(
      this._httpClient.get<ApiResponse<UserResponse & { phone?: string | null }>>(
        API_ENDPOINTS.users.me,
      ),
    );

    if (response.data === null) {
      throw new Error('The server returned no profile data.');
    }

    return this.toUserResponse(response.data);
  }

  async updateMyProfile(request: UserProfileUpdateRequest): Promise<UserResponse> {
    const response = await firstValueFrom(
      this._httpClient.patch<ApiResponse<UserResponse & { phone?: string | null }>>(
        API_ENDPOINTS.users.me,
        request,
      ),
    );

    if (response.data === null) {
      throw new Error('The server returned no updated profile data.');
    }

    return this.toUserResponse(response.data);
  }

  async createUser(request: CreateUserRequest): Promise<UserResponse> {
    const response = await firstValueFrom(
      this._httpClient.post<ApiResponse<UserResponse>>(API_ENDPOINTS.users.base, request),
    );

    if (response.data === null) {
      throw new Error('The server returned no created user data.');
    }

    return response.data;
  }

  async changeMyPassword(request: ChangePasswordRequest): Promise<void> {
    await firstValueFrom(
      this._httpClient.patch<ApiResponse<null>>(API_ENDPOINTS.users.changeMyPassword, request),
    );
  }

  async getAllUsersByRole(role?: UserRole): Promise<UserResponse[]> {
    let params = new HttpParams();
    if (role !== undefined) {
      params = params.set('role', role);
    }

    const response = await firstValueFrom(
      this._httpClient.get<ApiResponse<UserResponse[]>>(API_ENDPOINTS.users.base, { params }),
    );

    if (response.data === null) {
      throw new Error('The server returned no users data.');
    }

    return response.data;
  }

  private toUserResponse(user: UserResponse & { phone?: string | null }): UserResponse {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phone !== undefined ? user.phone : (user.phoneNumber ?? null),
      bio: user.bio,
      classroomId: user.classroomId,
    };
  }
}
