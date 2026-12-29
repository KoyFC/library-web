import { firstValueFrom, fromEvent, Observable, takeUntil } from 'rxjs';
import { toApiError } from './to-api-error';

// Turns the Observable into a Promise with our own error type
export async function sendRequest<T>(
  request: Observable<T>,
  abortSignal?: AbortSignal,
): Promise<T> {
  // Unsubscribing is what cancels an HttpClient request
  const cancellableRequest = abortSignal
    ? request.pipe(takeUntil(fromEvent(abortSignal, 'abort')))
    : request;

  try {
    return await firstValueFrom(cancellableRequest);
  } catch (error) {
    throw toApiError(error);
  }
}
