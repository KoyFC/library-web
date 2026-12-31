import { Component, computed, inject, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoanRow } from '#app/components/loans/loan-row/loan-row';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindMyLoansUseCase } from '#contexts/loans/application/usecases/find-my-loans.usecase';
import { RunLoanActionUseCase } from '#contexts/loans/application/usecases/run-loan-action.usecase';
import { LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { groupLoans } from '#app/pages/loans/loan-groups';

const MESSAGES: Partial<Record<LoanAction, string>> = {
  cancel: 'Reservation cancelled',
  confirm_pickup: 'Thanks for confirming',
  dispute_pickup: 'An admin will check it',
  report_return: 'Return reported, waiting for an admin',
  withdraw_report: 'Report withdrawn',
};

@Component({
  imports: [LoanRow, RouterLink, Skeleton],
  selector: 'app-my-loans',
  styleUrl: './my-loans.css',
  templateUrl: './my-loans.html',
})
export class MyLoans {
  protected readonly router = inject(Router);
  private readonly findMyLoansUseCase = inject(FindMyLoansUseCase);
  private readonly runLoanActionUseCase = inject(RunLoanActionUseCase);
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  // Loans with a request in progress, so only their buttons are blocked
  protected readonly busyIds = signal<ReadonlySet<string>>(new Set());

  protected readonly loansRequest = resource({
    loader: ({ abortSignal }) => this.findMyLoansUseCase.execute(abortSignal),
  });

  // Missing until there is an answer
  protected readonly groups = computed(() =>
    this.loansRequest.hasValue() ? groupLoans(this.loansRequest.value()) : undefined,
  );

  protected async run(id: string, action: LoanAction): Promise<void> {
    // Set before any await, so a second call finds it already there
    if (this.busyIds().has(id)) return;
    this.busyIds.update((ids) => new Set(ids).add(id));

    try {
      const changed = await this.runLoanActionUseCase.execute({ id, action });
      this.loansRequest.value.update((loans) =>
        loans?.map((loan) => (loan.id === id ? changed : loan)),
      );
      // The number of copies may have changed
      this.catalogCache.clear();
      this.toastService.showSuccess(MESSAGES[action] ?? 'Saved');
    } catch {
      // The toast is already on screen. Our list may be old, so ask again
      this.loansRequest.reload();
    } finally {
      this.busyIds.update((ids) => new Set([...ids].filter((other) => other !== id)));
    }
  }
}
