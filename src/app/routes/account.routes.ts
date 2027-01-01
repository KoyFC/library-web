import { Routes } from '@angular/router';
import { authGuard } from '#app/guards/auth-guard';
import { ChangePassword } from '#app/pages/account/change-password/change-password';

export const accountRoutes: Routes = [
  { path: 'account/password', canActivate: [authGuard], component: ChangePassword }
];
