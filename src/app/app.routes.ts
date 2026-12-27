import { Routes } from '@angular/router';
import { DashboardLayout } from './components/dashboard-layout/dashboard-layout';
import { Home } from './pages/home/home';

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayout,
    children: [{ path: '', component: Home, pathMatch: 'full' }],
  },
  { path: '**', redirectTo: '' },
];
