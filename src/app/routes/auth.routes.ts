import { Routes } from '@angular/router';
import { guestGuard } from '#app/guards/guest-guard';
import { Login } from '#app/pages/auth/login/login';

export const authRoutes: Routes = [{ path: 'login', canActivate: [guestGuard], component: Login }];
