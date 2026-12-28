import { firstValueFrom, Observable } from 'rxjs';
import { toApiError } from './to-api-error';

// Turns the Observable into a Promise with our own error type
export async function sendRequest<T>(request: Observable<T>): Promise<T> {
  try {
    return await firstValueFrom(request);
  } catch (error) {
    throw toApiError(error);
  }
}
