import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { firstValueFrom, tap } from 'rxjs';
import { API_ENDPOINTS } from '../../core/constants/api-endpoints.constant';
import { Router } from '@angular/router';
import { LoginRequest } from '../payload/requests/login-request';
import { RegisterRequest } from '../payload/requests/register-request';
import { ApiResponse } from '../payload/responses/api-response';
import { LoginResponse, UserRole } from '../payload/responses/login-response';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly _httpClient = inject(HttpClient);
  private readonly _router = inject(Router);
  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public register(registerRequest: RegisterRequest): Promise<ApiResponse<LoginResponse>> {
    return firstValueFrom(
      this._httpClient.post<ApiResponse<LoginResponse>>(
        API_ENDPOINTS.authentication.register,
        registerRequest,
      ),
    );
  }

  public login(loginRequest: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return firstValueFrom(
      this._httpClient
        .post<ApiResponse<LoginResponse>>(API_ENDPOINTS.authentication.login, loginRequest)
        .pipe(
          tap(({ data }) => {
            if (this._isBrowser && data?.token) {
              localStorage.setItem('access_token', data.token);
            }
            if (this._isBrowser && data?.role) {
              localStorage.setItem('user_role', data.role);
            }
            if (this._isBrowser) {
              if (data?.mustChangePassword) {
                localStorage.setItem('must_change_password', 'true');
              } else {
                localStorage.removeItem('must_change_password');
              }
            }
          }),
        ),
    );
  }

  public logout(): void {
    if (this._isBrowser) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_role');
      localStorage.removeItem('must_change_password');
    }
    void this._router.navigate(['/login']);
  }

  public isAuthenticated(): boolean {
    return Boolean(this._isBrowser && localStorage.getItem('access_token')?.trim());
  }

  public getUserRole(): UserRole | null {
    if (!this.isAuthenticated() || !this._isBrowser) {
      return null;
    }

    const role = localStorage.getItem('user_role')?.toUpperCase();
    return role === 'ADMIN' || role === 'TEACHER' || role === 'STUDENT' ? role : null;
  }

  public isPasswordChangeRequired(): boolean {
    return this._isBrowser && localStorage.getItem('must_change_password') === 'true';
  }

  public clearPasswordChangeRequired(): void {
    if (this._isBrowser) {
      localStorage.removeItem('must_change_password');
    }
  }

  public isStudent(): boolean {
    return this.getUserRole() === 'STUDENT';
  }

  public isAdmin(): boolean {
    return this.getUserRole() === 'ADMIN';
  }

  public isTeacher(): boolean {
    return this.getUserRole() === 'TEACHER';
  }
}
