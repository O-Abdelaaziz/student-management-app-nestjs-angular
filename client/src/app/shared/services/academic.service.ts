import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../core/constants/api-endpoints.constant';
import { AcademicResultRequest } from '../payload/requests/academic-result-request';
import { ApiResponse } from '../payload/responses/api-response';
import { AcademicResultResponse } from '../payload/responses/academic-result-response';

@Injectable({ providedIn: 'root' })
export class AcademicService {
  private readonly _httpClient = inject(HttpClient);

  getMyResults(): Promise<AcademicResultResponse[]> {
    return this.request(
      this._httpClient.get<ApiResponse<AcademicResultResponse[]>>(
        API_ENDPOINTS.academics.myResults,
      ),
      'academic results',
    );
  }

  createAcademicResult(request: AcademicResultRequest): Promise<AcademicResultResponse> {
    return this.request(
      this._httpClient.post<ApiResponse<AcademicResultResponse>>(
        API_ENDPOINTS.academics.submitResults,
        request,
      ),
      'academic result',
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
