import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmButton } from '#app/components/shared/confirm-button/confirm-button';
import { memberButtons } from '#app/components/loans/loan-row/member-buttons';
import { toItemSlug } from '#app/routes/item-slug';
import { Loan, LoanAction } from '#contexts/loans/domain/entities/loan.entity';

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

  protected readonly buttons = computed(() => memberButtons(this.loan()));

  // A deleted item has no page to link to
  protected readonly slug = computed(() => {
    const { itemId, itemTitle } = this.loan();
    return itemId && toItemSlug({ id: itemId, title: itemTitle });
  });
}
