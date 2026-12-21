import {
  CallHandler,
  ExecutionContext,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../responses/api.response';
import { Reflector } from '@nestjs/core';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

// @Injectable()
// export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>>
// {
//   intercept(
//     context: ExecutionContext,
//     next: CallHandler,
//   ): Observable<ApiResponse<T>> {
//     const response = context.switchToHttp().getResponse<Response>();

//     return next.handle().pipe(
//       map((data: T) => {
//         if (data instanceof ApiResponse) {
//           return data;
//         }
//         return new ApiResponse<T>(response.statusCode, 'Success', data ?? null);
//       }),
//     );
//   }
// }

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const statusCode = response.statusCode;

    const statusText = (HttpStatus[statusCode] || 'OK')
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    const customMessage =
      this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || 'Success';

    return next.handle().pipe(
      map((data: T) => {
        if (data instanceof ApiResponse) {
          return data;
        }

        return new ApiResponse<T>(
          statusCode,
          statusText,
          request.url,
          customMessage,
          data ?? null,
        );
      }),
    );
  }
}
