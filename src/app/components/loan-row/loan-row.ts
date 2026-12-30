import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmButton } from '#app/components/confirm-button/confirm-button';
import { toItemSlug } from '#app/routes/item-slug';
import { Loan, LoanAction, LoanStatus } from '#contexts/loans/domain/entities/loan.entity';

const BUTTONS: Partial<Record<LoanStatus, { label: string; action: LoanAction }>> = {
  reserved: { label: 'Cancel', action: 'cancel' },
  on_loan: { label: 'I returned it', action: 'report_return' },
  return_reported: { label: 'Withdraw report', action: 'withdraw_report' },
};

@Component({
  imports: [ConfirmButton, DatePipe, RouterLink],
  selector: 'app-loan-row',
  styleUrl: './loan-row.css',
  templateUrl: './loan-row.html',
})
export class LoanRow {
  readonly loan = input.required<Loan>();
  readonly busy = input(false);
  readonly disabled = input(false);
  readonly actionRequested = output<LoanAction>();

  // What the borrower can do now, if anything
  protected readonly button = computed(() => BUTTONS[this.loan().status]);

  // A deleted item has no page to link to
  protected readonly slug = computed(() => {
    const { itemId, itemTitle } = this.loan();
    return itemId && toItemSlug({ id: itemId, title: itemTitle });
  });
}
