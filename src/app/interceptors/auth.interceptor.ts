import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionService).currentSession();
  const isApi = request.url.startsWith(`${environment.apiUrl}/`);
  const isAuth = request.url.startsWith(`${environment.apiUrl}/auth/`);
  // The token must never reach other websites
  if (!session || !isApi || isAuth) return next(request);

  return next(withToken(request, session.token));
};

function withToken(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
