import { Routes } from '@angular/router';
import { DashboardLayout } from './components/layout/dashboard-layout/dashboard-layout';
import { Home } from './pages/home/home';
import { accountRoutes } from './routes/account.routes';
import { adminRoutes } from './routes/admin.routes';
import { authRoutes } from './routes/auth.routes';
import { catalogRoutes } from './routes/catalog.routes';
import { loanRoutes } from './routes/loan.routes';

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayout,
    children: [
      { path: '', component: Home, pathMatch: 'full' },
      ...catalogRoutes,
      ...loanRoutes,
      ...accountRoutes,
      ...adminRoutes
    ]
  },
  { path: 'auth', children: authRoutes },
  { path: '**', redirectTo: '' }
];
