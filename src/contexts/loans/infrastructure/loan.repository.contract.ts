import { LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { LoanDTO } from '#contexts/loans/domain/dtos/loan.dto';

export abstract class LoanRepository {
  abstract findMyLoans(abortSignal?: AbortSignal): Promise<LoanDTO[]>;
  abstract reserve(itemId: string): Promise<LoanDTO>;
  abstract runAction(id: string, action: LoanAction): Promise<LoanDTO>;
  abstract returnLoan(id: string): Promise<LoanDTO>;
}
