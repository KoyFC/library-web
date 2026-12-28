import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { environment } from '#environment';
import { toApiError } from '#contexts/shared/infrastructure/to-api-error';

// The forms show the first two, and the request that needed the renewal reports the last one
const SILENT_URLS = [
  `${environment.apiUrl}/auth/login`,
  `${environment.apiUrl}/auth/register`,
  `${environment.apiUrl}/auth/refresh`,
];

export const errorsInterceptor: HttpInterceptorFn = (request, next) => {
  if (SILENT_URLS.includes(request.url)) return next(request);

  // inject only works here, not later inside catchError
  const toastService = inject(ToastService);
  const sessionService = inject(SessionService);

  return next(request).pipe(
    catchError((error: unknown) => {
      const { status, message } = toApiError(error);
      // The login page already explains that the session has expired
      const sessionEnded = status === 401 && !sessionService.isAuthenticated();
      if (!sessionEnded) toastService.showError(message);
      throw error;
    }),
  );
};
