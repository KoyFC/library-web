import { DatePipe } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
import { ConfirmButton } from '#app/components/confirm-button/confirm-button';
import { RejectForm } from '#app/components/reject-form/reject-form';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { groupLoans } from '#app/pages/my-loans/loan-groups';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindAllLoansUseCase } from '#contexts/loans/application/usecases/find-all-loans.usecase';
import {
  LoanActionRequest,
  RunLoanActionUseCase,
} from '#contexts/loans/application/usecases/run-loan-action.usecase';

@Component({
  imports: [ConfirmButton, DatePipe, RejectForm, Skeleton],
  selector: 'app-manage-loans',
  styleUrl: './manage-loans.css',
  templateUrl: './manage-loans.html',
})
export class ManageLoans {
  private readonly findAllLoansUseCase = inject(FindAllLoansUseCase);
  private readonly runLoanActionUseCase = inject(RunLoanActionUseCase);
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  // Loans with a request in progress, so only their buttons are blocked
  protected readonly busyIds = signal<ReadonlySet<string>>(new Set());
  // The reservation whose reason is being written
  protected readonly rejectingId = signal<string | undefined>(undefined);

  protected readonly loansRequest = resource({
    loader: ({ abortSignal }) => this.findAllLoansUseCase.execute(abortSignal),
  });

  protected readonly groups = computed(() =>
    this.loansRequest.hasValue() ? groupLoans(this.loansRequest.value()) : undefined,
  );

  // They can still take the item, but the admin should know
  protected readonly lateUserIds = computed(
    () =>
      new Set(
        this.loansRequest.hasValue()
          ? this.loansRequest
              .value()
              .filter((loan) => loan.overdue)
              .map((loan) => loan.userId)
          : [],
      ),
  );

  protected handOver(id: string): Promise<void> {
    return this.change({ id, action: 'hand_over' }, 'Item handed over');
  }

  protected reject(id: string, reason: string): Promise<void> {
    return this.change({ id, action: 'reject', reason }, 'Reservation rejected');
  }

  // With or without a report from the member
  protected confirmReturn(id: string): Promise<void> {
    return this.change({ id, action: 'confirm_return' }, 'Return confirmed');
  }

  private async change(request: LoanActionRequest, message: string): Promise<void> {
    const { id } = request;
    // Set before any await, so a second call finds it already there
    if (this.busyIds().has(id)) return;
    this.busyIds.update((ids) => new Set(ids).add(id));

    try {
      const changed = await this.runLoanActionUseCase.execute(request);
      // The answer does not say who the borrower is, so keep what we had
      this.loansRequest.value.update((loans) =>
        loans?.map((loan) => (loan.id === id ? { ...loan, ...changed } : loan)),
      );
      this.rejectingId.set(undefined);
      // The number of copies may have changed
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
