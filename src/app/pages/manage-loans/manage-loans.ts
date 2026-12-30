import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
import { ConfirmButton } from '#app/components/confirm-button/confirm-button';
import { ReasonForm } from '#app/components/reason-form/reason-form';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { AdminButton, adminButtons } from '#app/pages/manage-loans/admin-buttons';
import { groupLoans } from '#app/pages/my-loans/loan-groups';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindAllLoansUseCase } from '#contexts/loans/application/usecases/find-all-loans.usecase';
import { LoanAction, LoanWithUser } from '#contexts/loans/domain/entities/loan.entity';
import {
  LoanActionRequest,
  RunLoanActionUseCase,
} from '#contexts/loans/application/usecases/run-loan-action.usecase';

const MESSAGES: Partial<Record<LoanAction, string>> = {
  hand_over: 'Item handed over',
  reject: 'Reservation rejected',
  keep_loan: 'Loan kept',
  void_loan: 'Loan voided',
  confirm_return: 'Return confirmed',
  not_received: 'Sent to review',
  not_returned: 'Loan is open again',
  mark_lost: 'Marked as lost',
  mark_found: 'Marked as found',
};

@Component({
  imports: [ConfirmButton, DatePipe, NgTemplateOutlet, ReasonForm, Skeleton],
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
  // The action whose reason is being written
  protected readonly asking = signal<(AdminButton & { id: string }) | undefined>(undefined);
  protected readonly buttonsFor = adminButtons;

  protected readonly loansRequest = resource({
    loader: ({ abortSignal }) => this.findAllLoansUseCase.execute(abortSignal),
  });

  protected readonly groups = computed(() =>
    this.loansRequest.hasValue() ? groupLoans(this.loansRequest.value()) : undefined,
  );

  protected readonly sections = computed(() => {
    const groups = this.groups();
    if (!groups) return [];
    return [
      { title: 'Waiting to be handed over', loans: groups.reserved, empty: 'No reservations' },
      { title: 'Returns and disputes', loans: groups.waiting, empty: 'Nothing to answer' },
      { title: 'On loan', loans: [...groups.overdue, ...groups.active], empty: 'Nothing on loan' },
    ];
  });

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

  protected press(loan: LoanWithUser, button: AdminButton): void {
    if (button.needsReason) {
      this.asking.set({ ...button, id: loan.id });
    } else {
      this.run({ id: loan.id, action: button.action });
    }
  }

  protected async run(request: LoanActionRequest): Promise<void> {
    const { id, action } = request;
    // Set before any await, so a second call finds it already there
    if (this.busyIds().has(id)) return;
    this.busyIds.update((ids) => new Set(ids).add(id));

    try {
      const changed = await this.runLoanActionUseCase.execute(request);
      // The answer does not say who the borrower is, so keep what we had
      this.loansRequest.value.update((loans) =>
        loans?.map((loan) => (loan.id === id ? { ...loan, ...changed } : loan)),
      );
      this.asking.set(undefined);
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
