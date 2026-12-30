import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoanRow } from '#app/components/loan-row/loan-row';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindMyLoansUseCase } from '#contexts/loans/application/usecases/find-my-loans.usecase';
import { ReturnLoanUseCase } from '#contexts/loans/application/usecases/return-loan.usecase';
import { RunLoanActionUseCase } from '#contexts/loans/application/usecases/run-loan-action.usecase';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';
import { groupLoans } from './loan-groups';

@Component({
  imports: [LoanRow, RouterLink, Skeleton],
  selector: 'app-my-loans',
  styleUrl: './my-loans.css',
  templateUrl: './my-loans.html',
})
export class MyLoans {
  private readonly findMyLoansUseCase = inject(FindMyLoansUseCase);
  private readonly returnLoanUseCase = inject(ReturnLoanUseCase);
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

  protected returnLoan(id: string): Promise<void> {
    return this.change(id, () => this.returnLoanUseCase.execute(id), 'Item returned');
  }

  protected cancel(id: string): Promise<void> {
    return this.change(
      id,
      () => this.runLoanActionUseCase.execute({ id, action: 'cancel' }),
      'Reservation cancelled',
    );
  }

  private async change(id: string, request: () => Promise<Loan>, message: string): Promise<void> {
    // Set before any await, so a second call finds it already there
    if (this.busyIds().has(id)) return;
    this.busyIds.update((ids) => new Set(ids).add(id));

    try {
      const changed = await request();
      this.loansRequest.value.update((loans) =>
        loans?.map((loan) => (loan.id === id ? changed : loan)),
      );
      // There is one more copy now
      this.catalogCache.clear();
      this.toastService.showSuccess(message);
    } catch {
      // The toast is already on screen. Our list may be old, so ask again
      this.loansRequest.reload();
    } finally {
      this.busyIds.update((ids) => new Set([...ids].filter((other) => other !== id)));
    }
  }
}
