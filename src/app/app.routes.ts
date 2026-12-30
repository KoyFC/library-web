import { Routes } from '@angular/router';
import { DashboardLayout } from './components/dashboard-layout/dashboard-layout';
import { Home } from './pages/home/home';
import { authRoutes } from './routes/auth.routes';
import { catalogRoutes } from './routes/catalog.routes';
import { loanRoutes } from './routes/loan.routes';

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayout,
    children: [{ path: '', component: Home, pathMatch: 'full' }, ...catalogRoutes, ...loanRoutes],
  },
  { path: 'auth', children: authRoutes },
  { path: '**', redirectTo: '' },
];
