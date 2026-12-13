// import {
//   ArgumentsHost,
//   Catch,
//   ExceptionFilter,
//   HttpException,
//   HttpStatus,
// } from '@nestjs/common';
// import { Response } from 'express';
// // @Catch(HttpException)
// // export class ApiExceptionFilter<T extends HttpException> implements ExceptionFilter {
// //   catch(exception: T, host: ArgumentsHost) {}
// // }

// @Catch(HttpException)
// export class ApiExceptionFilter implements ExceptionFilter {
//   catch(exception: HttpException, host: ArgumentsHost) {
//     const context = host.switchToHttp();
//     const response = context.getResponse<Response>();
//     const status = exception.getStatus();
//     const exceptionResponse = exception.getResponse();

//     // const message =
//     //   typeof exceptionResponse === 'string'
//     //     ? exceptionResponse
//     //     : (exceptionResponse as any).message || exception.message;

//     // response.status(status).json({
//     //   statusCode: status,
//     //   message: message,
//     // });

//     const time = new Date().toISOString();
//     const statusText = HttpStatus[status] || 'UNKNOWN_ERROR';

//     const message =
//       typeof exceptionResponse === 'object' && exceptionResponse !== null
//         ? (exceptionResponse as any).message || exception.message
//         : exceptionResponse;

//     response.status(status).json({
//       time,
//       statusCode: status,
//       status: statusText,
//       message: Array.isArray(message) ? message[0] : message,
//       data: null,
//     });
//   }
// }

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { formatHttpStatusText } from '../utils/http-status.util';
import { ApiResponse } from '../responses/api.response';
// NESTJS Name this filter also as :AllExceptionsFilter
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const statusText = formatHttpStatusText(status);;

    let message = 'Internal server error';

    if (isHttpException) {
      const exceptionResponse = exception.getResponse();
      const rawMessage =
        typeof exceptionResponse === 'object' && exceptionResponse !== null
          ? (exceptionResponse as any).message || exception.message
          : exceptionResponse;

      message = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;
    } else {
      this.logger.error(
        `Unhandled exception on ${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const errorResponse = new ApiResponse<null>(
      status,
      statusText,
      request.url,
      message,
      null,
    );

    response.status(status).json(errorResponse);
  }
}
