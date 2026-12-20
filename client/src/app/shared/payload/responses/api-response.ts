export interface ApiResponse<T> {
  timestamp: string;
  statusCode: number;
  statusText: string;
  path: string;
  message: string;
  data: T | null;
}
