import { Routes } from '@angular/router';
import { authGuard } from '#app/guards/auth-guard';
import { Catalog } from '#app/pages/catalog/catalog/catalog';
import { ItemDetail } from '#app/pages/catalog/item-detail/item-detail';

export const catalogRoutes: Routes = [
  { path: 'catalog', canActivate: [authGuard], component: Catalog },
  { path: 'catalog/:slug', canActivate: [authGuard], component: ItemDetail },
];
