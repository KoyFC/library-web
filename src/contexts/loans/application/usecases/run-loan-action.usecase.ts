import { inject, Service } from '@angular/core';
import { LoanService } from '#contexts/loans/application/loan.service';
import { Loan, LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class RunLoanActionUseCase extends UseCase<{ id: string; action: LoanAction }, Loan> {
  private readonly loanService = inject(LoanService);

  override execute({ id, action }: { id: string; action: LoanAction }): Promise<Loan> {
    return this.loanService.runAction(id, action);
  }
}
