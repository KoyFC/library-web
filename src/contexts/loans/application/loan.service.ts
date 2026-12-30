import { inject, Service } from '@angular/core';
import { Loan, LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { LoanMapper } from '#contexts/loans/domain/mappers/loan.mapper';
import { LoanRepository } from '#contexts/loans/infrastructure/loan.repository.contract';

@Service()
export class LoanService {
  private readonly repository = inject(LoanRepository);
  private readonly mapper = new LoanMapper();

  async findMyLoans(abortSignal?: AbortSignal): Promise<Loan[]> {
    const loans = await this.repository.findMyLoans(abortSignal);
    return loans.map((dto) => this.mapper.toEntity(dto));
  }

  async reserve(itemId: string): Promise<Loan> {
    return this.mapper.toEntity(await this.repository.reserve(itemId));
  }

  async runAction(id: string, action: LoanAction): Promise<Loan> {
    return this.mapper.toEntity(await this.repository.runAction(id, action));
  }

  async returnLoan(id: string): Promise<Loan> {
    return this.mapper.toEntity(await this.repository.returnLoan(id));
  }
}
