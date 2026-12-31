import { Routes } from '@angular/router';
import { adminGuard } from '#app/guards/admin-guard';
import { authGuard } from '#app/guards/auth-guard';
import { Catalog } from '#app/pages/catalog/catalog';
import { CreateItem } from '#app/pages/admin/create-item/create-item';
import { EditItem } from '#app/pages/admin/edit-item/edit-item';
import { ItemDetail } from '#app/pages/item-detail/item-detail';
import { ManageItems } from '#app/pages/admin/manage-items/manage-items';

export const catalogRoutes: Routes = [
  { path: 'catalog', canActivate: [authGuard], component: Catalog },
  { path: 'catalog/:slug', canActivate: [authGuard], component: ItemDetail },
  { path: 'admin/items', canActivate: [adminGuard], component: ManageItems },
  { path: 'admin/items/new', canActivate: [adminGuard], component: CreateItem },
  { path: 'admin/items/:id/edit', canActivate: [adminGuard], component: EditItem },
];
