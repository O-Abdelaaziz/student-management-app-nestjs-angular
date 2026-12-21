import { HttpException, HttpStatus } from '@nestjs/common'

export class ApiException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
  ) {
    super(message, statusCode);
  }
}

// Keep domain-specific exceptions that NestJS doesn't provide
export class InvalidCredentialsException extends ApiException {
  constructor(message = 'Invalid email or password') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}