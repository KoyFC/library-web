import { inject, Service } from '@angular/core';
import { LoanService } from '#contexts/loans/application/loan.service';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class ReserveItemUseCase extends UseCase<string, Loan> {
  private readonly loanService = inject(LoanService);

  override execute(itemId: string): Promise<Loan> {
    return this.loanService.reserve(itemId);
  }
}
