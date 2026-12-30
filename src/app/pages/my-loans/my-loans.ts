import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoanRow } from '#app/components/loan-row/loan-row';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindMyLoansUseCase } from '#contexts/loans/application/usecases/find-my-loans.usecase';
import { ReturnLoanUseCase } from '#contexts/loans/application/usecases/return-loan.usecase';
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
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  // Loans being returned, so only their buttons are blocked
  protected readonly returningIds = signal<ReadonlySet<string>>(new Set());

  protected readonly loansRequest = resource({
    loader: ({ abortSignal }) => this.findMyLoansUseCase.execute(abortSignal),
  });

  // Missing until there is an answer
  protected readonly groups = computed(() =>
    this.loansRequest.hasValue() ? groupLoans(this.loansRequest.value()) : undefined,
  );

  protected async returnLoan(id: string): Promise<void> {
    // Set before any await, so a second call finds it already there
    if (this.returningIds().has(id)) return;
    this.returningIds.update((ids) => new Set(ids).add(id));

    try {
      const returned = await this.returnLoanUseCase.execute(id);
      this.loansRequest.value.update((loans) =>
        loans?.map((loan) => (loan.id === id ? returned : loan)),
      );
      // There is one more copy now
      this.catalogCache.clear();
      this.toastService.showSuccess('Item returned');
    } catch {
      // The toast is already on screen. Our list may be old, so ask again
      this.loansRequest.reload();
    } finally {
      this.returningIds.update((ids) => new Set([...ids].filter((other) => other !== id)));
    }
  }
}
