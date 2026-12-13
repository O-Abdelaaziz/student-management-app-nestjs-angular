export class ApiResponse<T> {
  timestamp: string;
  statusCode: number;
  statusText: string;
  path: string;
  message: string;
  data: T | null;

  constructor(
    statusCode: number,
    statusText: string,
    path: string,
    message: string,
    data: T | null = null,
  ) {
    this.timestamp = new Date().toISOString();
    this.statusCode = statusCode;
    this.statusText = statusText;
    this.path = path;
    this.message = message;
    this.data = data;
  }

  //    static success<T>(data: T, message = 'Success'): ApiResponse<T> {
  //     return new ApiResponse(200, message, data);
  //   }

  //   static created<T>(data: T, message = 'Created successfully'): ApiResponse<T> {
  //     return new ApiResponse(201, message, data);
  //   }
}
