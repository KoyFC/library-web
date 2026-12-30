import { LoanDTO } from '#contexts/loans/domain/dtos/loan.dto';

export abstract class LoanRepository {
  abstract findMyLoans(abortSignal?: AbortSignal): Promise<LoanDTO[]>;
  abstract borrow(itemId: string): Promise<LoanDTO>;
  abstract returnLoan(id: string): Promise<LoanDTO>;
}
