import { HttpErrorResponse } from '@angular/common/http';

export function getHttpErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof HttpErrorResponse) {
    const message = error.error?.message;
    if (Array.isArray(message)) {
      return message.join(' ');
    }
    if (typeof message === 'string') {
      return message;
    }
  }

  return error instanceof Error ? error.message : fallback;
}
