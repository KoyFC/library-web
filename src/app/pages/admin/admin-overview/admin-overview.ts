import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { groupLoans } from '#app/pages/loans/loan-groups';
import { SessionService } from '#app/services/session/session.service';
import { FindAllItemsUseCase } from '#contexts/items/application/usecases/find-all-items.usecase';
import { FindAllLoansUseCase } from '#contexts/loans/application/usecases/find-all-loans.usecase';
import { FindAllUsersUseCase } from '#contexts/users/application/usecases/find-all-users.usecase';

type Overview = {
  reservedLoans: number;
  waitingLoans: number;
  overdueLoans: number;
  totalItems: number;
  visibleItems: number;
  totalUsers: number;
};

@Component({
  imports: [NgTemplateOutlet, RouterLink, Skeleton],
  selector: 'app-admin-overview',
  styleUrl: './admin-overview.css',
  templateUrl: './admin-overview.html'
})
export class AdminOverview {
  private readonly findAllLoansUseCase = inject(FindAllLoansUseCase);
  private readonly findAllItemsUseCase = inject(FindAllItemsUseCase);
  private readonly findAllUsersUseCase = inject(FindAllUsersUseCase);
  protected readonly session = inject(SessionService);

  protected readonly overviewRequest = resource({
    loader: ({ abortSignal }) => this.loadOverview(abortSignal)
  });

  private async loadOverview(abortSignal: AbortSignal): Promise<Overview> {
    // Only the totals are needed, so one row is enough
    const query = { limit: 1 };
    const [loans, itemPage, visibleItemPage, userPage] = await Promise.all([
      this.findAllLoansUseCase.execute(abortSignal),
      this.findAllItemsUseCase.execute({ query, abortSignal }),
      this.findAllItemsUseCase.execute({ query: { ...query, hidden: false }, abortSignal }),
      this.findAllUsersUseCase.execute({ query, abortSignal })
    ]);
    const loanGroups = groupLoans(loans);

    return {
      reservedLoans: loanGroups.reserved.length,
      waitingLoans: loanGroups.waiting.length,
      // Also the disputed and reported ones, like the Overdue filter in Manage loans
      overdueLoans: loans.filter((loan) => loan.overdue).length,
      totalItems: itemPage.total,
      visibleItems: visibleItemPage.total,
      totalUsers: userPage.total
    };
  }
}
