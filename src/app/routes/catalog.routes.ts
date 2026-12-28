import { Routes } from '@angular/router';
import { authGuard } from '#app/guards/auth-guard';
import { Catalog } from '#app/pages/catalog/catalog';

export const catalogRoutes: Routes = [
  { path: 'catalog', canActivate: [authGuard], component: Catalog },
];
