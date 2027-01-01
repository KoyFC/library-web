import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { groupLoans } from '#app/pages/loans/loan-groups';
import { SessionService } from '#app/services/session/session.service';
import { FindAllLoansUseCase } from '#contexts/loans/application/usecases/find-all-loans.usecase';

type Overview = {
  reservedLoans: number;
  waitingLoans: number;
  overdueLoans: number;
};

@Component({
  imports: [RouterLink, Skeleton],
  selector: 'app-admin-overview',
  templateUrl: './admin-overview.html'
})
export class AdminOverview {
  private readonly findAllLoansUseCase = inject(FindAllLoansUseCase);
  protected readonly session = inject(SessionService);

  protected readonly overviewRequest = resource({
    loader: ({ abortSignal }) => this.loadOverview(abortSignal)
  });

  private async loadOverview(abortSignal: AbortSignal): Promise<Overview> {
    const loans = await this.findAllLoansUseCase.execute(abortSignal);
    const loanGroups = groupLoans(loans);

    return {
      reservedLoans: loanGroups.reserved.length,
      waitingLoans: loanGroups.waiting.length,
      // Also the disputed and reported ones, like the Overdue filter in Manage loans
      overdueLoans: loans.filter((loan) => loan.overdue).length
    };
  }
}
