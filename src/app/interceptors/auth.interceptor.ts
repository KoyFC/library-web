import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap } from 'rxjs';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { RenewSessionUseCase } from '#contexts/auth/application/usecases/renew-session.usecase';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionService).currentSession();
  const isApi = request.url.startsWith(`${environment.apiUrl}/`);
  const isAuth = request.url.startsWith(`${environment.apiUrl}/auth/`);
  // The token must never reach other websites
  if (!session || !isApi || isAuth) return next(request);

  // inject only works here, not later inside catchError
  const renewSessionUseCase = inject(RenewSessionUseCase);

  return next(withToken(request, session.token)).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) throw error;

      return from(renewSessionUseCase.execute(session)).pipe(
        switchMap((token) => {
          if (!token) throw error;
          // This second try is not caught, so it never loops
          return next(withToken(request, token));
        }),
      );
    }),
  );
};

function withToken(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
