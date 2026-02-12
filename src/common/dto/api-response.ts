import { HttpStatus } from '@nestjs/common';
import { Pagination } from './pagination';

export class ApiResponse<T> {
  statusCode: number;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
  pagination?: Pagination;

  constructor(partial: Partial<ApiResponse<T>>) {
    Object.assign(this, partial);
  }

  static success<T>(
    data?: T,
    message?: string,
    statusCode?: number,
  ): ApiResponse<T> {
    return new ApiResponse<T>({
      message,
      data,
      statusCode,
    });
  }

  static message(
    message: string,
    statusCode: number = HttpStatus.OK,
  ): ApiResponse<null> {
    return new ApiResponse<null>({
      message,
      statusCode,
    });
  }

  static error(
    errors?: Record<string, string>,
    message?: string,
    statusCode?: number,
  ): ApiResponse<null> {
    return new ApiResponse<null>({
      message,
      errors,
      statusCode,
    });
  }

  static paginated<T>(
    data: T,
    pagination: Pagination,
    statusCode: number = HttpStatus.OK,
  ): ApiResponse<T> {
    return new ApiResponse<T>({
      data,
      pagination,
      statusCode,
    });
  }
}
