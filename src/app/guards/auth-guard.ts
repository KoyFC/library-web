import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '#app/services/session/session.service';

// Only for logged-in users
export const authGuard: CanActivateFn = () =>
  inject(SessionService).isAuthenticated() ? true : inject(Router).createUrlTree(['/auth/login']);
