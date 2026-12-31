import { Routes } from '@angular/router';
import { authGuard } from '#app/guards/auth-guard';
import { MyLoans } from '#app/pages/loans/my-loans/my-loans';

export const loanRoutes: Routes = [{ path: 'loans', canActivate: [authGuard], component: MyLoans }];
