import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoanRow } from '#app/components/loan-row/loan-row';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { SessionService } from '#app/services/session/session.service';
import { FindMyLoansUseCase } from '#contexts/loans/application/usecases/find-my-loans.usecase';
import { groupLoans } from './loan-groups';

@Component({
  imports: [LoanRow, RouterLink, Skeleton],
  selector: 'app-my-loans',
  styleUrl: './my-loans.css',
  templateUrl: './my-loans.html',
})
export class MyLoans {
  private readonly findMyLoansUseCase = inject(FindMyLoansUseCase);
  protected readonly session = inject(SessionService);

  protected readonly loansRequest = resource({
    loader: ({ abortSignal }) => this.findMyLoansUseCase.execute(abortSignal),
  });

  // Missing until there is an answer
  protected readonly groups = computed(() =>
    this.loansRequest.hasValue() ? groupLoans(this.loansRequest.value()) : undefined,
  );
}
