import { Routes } from '@angular/router';
import { adminGuard } from '#app/guards/admin-guard';
import { AddUser } from '#app/pages/admin/add-user/add-user';
import { AdminOverview } from '#app/pages/admin/admin-overview/admin-overview';
import { CreateItem } from '#app/pages/admin/create-item/create-item';
import { EditItem } from '#app/pages/admin/edit-item/edit-item';
import { EditUser } from '#app/pages/admin/edit-user/edit-user';
import { ManageItems } from '#app/pages/admin/manage-items/manage-items';
import { ManageLoans } from '#app/pages/admin/manage-loans/manage-loans';
import { ManageUsers } from '#app/pages/admin/manage-users/manage-users';

export const adminRoutes: Routes = [
  { path: 'admin', pathMatch: 'full', canActivate: [adminGuard], component: AdminOverview },
  { path: 'admin/items', canActivate: [adminGuard], component: ManageItems },
  { path: 'admin/items/new', canActivate: [adminGuard], component: CreateItem },
  { path: 'admin/items/:id/edit', canActivate: [adminGuard], component: EditItem },
  { path: 'admin/loans', canActivate: [adminGuard], component: ManageLoans },
  { path: 'admin/users', canActivate: [adminGuard], component: ManageUsers },
  { path: 'admin/users/new', canActivate: [adminGuard], component: AddUser },
  { path: 'admin/users/:id/edit', canActivate: [adminGuard], component: EditUser }
];
