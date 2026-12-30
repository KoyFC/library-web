import { inject, Service } from '@angular/core';
import { LoanService } from '#contexts/loans/application/loan.service';
import { LoanWithUser } from '#contexts/loans/domain/entities/loan.entity';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class FindAllLoansUseCase extends UseCase<AbortSignal, LoanWithUser[]> {
  private readonly loanService = inject(LoanService);

  override execute(abortSignal: AbortSignal): Promise<LoanWithUser[]> {
    return this.loanService.findAll(abortSignal);
  }
}
