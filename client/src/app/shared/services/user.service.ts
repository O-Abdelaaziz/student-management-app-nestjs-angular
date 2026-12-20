import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_ENDPOINTS } from '../../core/constants/api-endpoints.constant';
import { ApiResponse } from '../payload/responses/api-response';
import { UserResponse } from '../payload/responses/user-response';
import { UserRole } from '../payload/responses/login-response';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _httpClient = inject(HttpClient);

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
}
