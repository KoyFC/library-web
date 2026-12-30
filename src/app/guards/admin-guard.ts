import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';

export const adminGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);

  if (!session.isAuthenticated()) return router.createUrlTree(['/auth/login']);
  if (session.isAdmin()) return true;

  inject(ToastService).showError('Only admins can do this');
  return router.createUrlTree(['/catalog']);
};
