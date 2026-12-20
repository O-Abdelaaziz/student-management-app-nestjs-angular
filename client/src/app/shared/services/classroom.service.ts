import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../core/constants/api-endpoints.constant';
import { AssignStudentToClassroomRequest } from '../payload/requests/assign-student-to-classroom-request';
import { AssignTeacherToClassroomRequest } from '../payload/requests/assign-teacher-to-classroom-request';
import { ClassroomCreateRequest } from '../payload/requests/classroom-create-request';
import { ClassroomUpdateRequest } from '../payload/requests/classroom-update-request';
import { ApiResponse } from '../payload/responses/api-response';
import { ClassroomResponse } from '../payload/responses/classroom-response';
import { UserResponse } from '../payload/responses/user-response';

@Injectable({ providedIn: 'root' })
export class ClassroomService {
  private readonly _httpClient = inject(HttpClient);

  getMyClassmates(): Promise<UserResponse[]> {
    return this.request(
      this._httpClient.get<ApiResponse<UserResponse[]>>(API_ENDPOINTS.classrooms.myClassmates),
      'classmates',
    );
  }

  getMyStudents(): Promise<UserResponse[]> {
    return this.request(
      this._httpClient.get<ApiResponse<UserResponse[]>>(API_ENDPOINTS.classrooms.myStudents),
      'students',
    );
  }

  getAllClassrooms(): Promise<ClassroomResponse[]> {
    return this.request(
      this._httpClient.get<ApiResponse<ClassroomResponse[]>>(API_ENDPOINTS.classrooms.base),
      'classrooms',
    );
  }

  assignTeacherToClassroom(request: AssignTeacherToClassroomRequest): Promise<ClassroomResponse> {
    return this.request(
      this._httpClient.post<ApiResponse<ClassroomResponse>>(
        API_ENDPOINTS.classrooms.assignTeacher,
        request,
      ),
      'classroom assignment',
    );
  }

  assignStudentToClassroom(request: AssignStudentToClassroomRequest): Promise<UserResponse> {
    return this.request(
      this._httpClient.post<ApiResponse<UserResponse>>(
        API_ENDPOINTS.classrooms.assignStudent,
        request,
      ),
      'student assignment',
    );
  }

  createClassroom(request: ClassroomCreateRequest): Promise<ClassroomResponse> {
    return this.request(
      this._httpClient.post<ApiResponse<ClassroomResponse>>(API_ENDPOINTS.classrooms.base, request),
      'classroom',
    );
  }

  updateClassroom(request: ClassroomUpdateRequest): Promise<ClassroomResponse> {
    return this.request(
      this._httpClient.put<ApiResponse<ClassroomResponse>>(API_ENDPOINTS.classrooms.base, request),
      'classroom',
    );
  }

  private async request<T>(request: Observable<ApiResponse<T>>, resourceName: string): Promise<T> {
    const response = await firstValueFrom(request);

    if (response.data === null) {
      throw new Error(`The server returned no ${resourceName} data.`);
    }

    return response.data;
  }
}
