import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/api-endpoints.constant';

const apiBaseUrl = new URL(API_BASE_URL);
const publicAuthenticationPaths = [
  new URL(API_ENDPOINTS.authentication.login).pathname,
  new URL(API_ENDPOINTS.authentication.register).pathname,
];

function shouldAttachToken(requestUrl: string): boolean {
  const url = new URL(requestUrl, apiBaseUrl);
  const isApiRequest =
    url.origin === apiBaseUrl.origin &&
    (url.pathname === apiBaseUrl.pathname ||
      url.pathname.startsWith(`${apiBaseUrl.pathname}/`));

  return isApiRequest && !publicAuthenticationPaths.includes(url.pathname);
}

export const authenticationInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  const token =
    isBrowser && shouldAttachToken(req.url)
      ? localStorage.getItem('access_token')
      : null;

  const authenticatedRequest = token
    ? req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
    : req;

  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      if (
        token &&
        error instanceof HttpErrorResponse &&
        error.status === 401
      ) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_role');
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
