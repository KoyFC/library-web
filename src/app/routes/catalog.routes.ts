import { Routes } from '@angular/router';
import { adminGuard } from '#app/guards/admin-guard';
import { authGuard } from '#app/guards/auth-guard';
import { Catalog } from '#app/pages/catalog/catalog';
import { ItemDetail } from '#app/pages/item-detail/item-detail';
import { ManageItems } from '#app/pages/manage-items/manage-items';

export const catalogRoutes: Routes = [
  { path: 'catalog', canActivate: [authGuard], component: Catalog },
  { path: 'catalog/:slug', canActivate: [authGuard], component: ItemDetail },
  { path: 'admin/items', canActivate: [adminGuard], component: ManageItems },
];
