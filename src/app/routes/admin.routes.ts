import { Routes } from '@angular/router';
import { AdminLayout } from '#app/components/layout/admin-layout/admin-layout';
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
  {
    path: 'admin',
    component: AdminLayout,
    // Runs on every page change inside the panel, not only when entering it
    canActivateChild: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', component: AdminOverview },
      { path: 'items', component: ManageItems },
      { path: 'items/new', component: CreateItem },
      { path: 'items/:id/edit', component: EditItem },
      { path: 'loans', component: ManageLoans },
      { path: 'users', component: ManageUsers },
      { path: 'users/new', component: AddUser },
      { path: 'users/:id/edit', component: EditUser }
    ]
  }
];
