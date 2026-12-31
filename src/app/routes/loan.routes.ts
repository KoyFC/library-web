import { Routes } from '@angular/router';
import { adminGuard } from '#app/guards/admin-guard';
import { authGuard } from '#app/guards/auth-guard';
import { ManageLoans } from '#app/pages/admin/manage-loans/manage-loans';
import { MyLoans } from '#app/pages/my-loans/my-loans';

export const loanRoutes: Routes = [
  { path: 'loans', canActivate: [authGuard], component: MyLoans },
  { path: 'admin/loans', canActivate: [adminGuard], component: ManageLoans },
];
