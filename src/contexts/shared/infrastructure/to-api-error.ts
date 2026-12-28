import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!(error instanceof HttpErrorResponse)) return new ApiError(0, 'Something went wrong');
  // Status 0 means the request never got an answer
  if (error.status === 0) return new ApiError(0, 'Cannot reach the server');
  return new ApiError(error.status, error.error?.message ?? 'Something went wrong');
}
