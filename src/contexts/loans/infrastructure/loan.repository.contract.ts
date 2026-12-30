import { LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { LoanDTO, LoanWithUserDTO } from '#contexts/loans/domain/dtos/loan.dto';

export abstract class LoanRepository {
  abstract findMyLoans(abortSignal?: AbortSignal): Promise<LoanDTO[]>;
  abstract reserve(itemId: string): Promise<LoanDTO>;
  abstract runAction(id: string, action: LoanAction, reason?: string): Promise<LoanDTO>;
  // Every user's loans, only for admins
  abstract findAll(abortSignal?: AbortSignal): Promise<LoanWithUserDTO[]>;
  abstract returnLoan(id: string): Promise<LoanDTO>;
}
