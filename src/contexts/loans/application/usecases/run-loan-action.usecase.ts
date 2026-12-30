import { inject, Service } from '@angular/core';
import { LoanService } from '#contexts/loans/application/loan.service';
import { Loan, LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type LoanActionRequest = {
  id: string;
  action: LoanAction;
  reason?: string;
};

@Service()
export class RunLoanActionUseCase extends UseCase<LoanActionRequest, Loan> {
  private readonly loanService = inject(LoanService);

  override execute({ id, action, reason }: LoanActionRequest): Promise<Loan> {
    return this.loanService.runAction(id, action, reason);
  }
}
