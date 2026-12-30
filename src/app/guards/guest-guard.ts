import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { getReturnUrl } from '#app/routes/return-url';
import { SessionService } from '#app/services/session/session.service';

// Only for visitors who are not logged in
export const guestGuard: CanActivateFn = (route) => {
  if (!inject(SessionService).isAuthenticated()) return true;
  return inject(Router).parseUrl(getReturnUrl(route.queryParams['returnUrl']) ?? '/catalog');
};
