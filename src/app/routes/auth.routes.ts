import { Routes } from '@angular/router';
import { guestGuard } from '#app/guards/guest-guard';
import { Login } from '#app/pages/auth/login/login';
import { Register } from '#app/pages/auth/register/register';

export const authRoutes: Routes = [
  { path: 'login', canActivate: [guestGuard], component: Login },
  { path: 'register', canActivate: [guestGuard], component: Register },
];
