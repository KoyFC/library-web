import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toItemSlug } from '#app/routes/item-slug';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-loan-row',
  styleUrl: './loan-row.css',
  templateUrl: './loan-row.html',
})
export class LoanRow {
  readonly loan = input.required<Loan>();

  // A deleted item has no page to link to
  protected readonly slug = computed(() => {
    const { itemId, itemTitle } = this.loan();
    return itemId && toItemSlug({ id: itemId, title: itemTitle });
  });
}
