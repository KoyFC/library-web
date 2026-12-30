import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { LoanDTO } from '#contexts/loans/domain/dtos/loan.dto';
import { LoanRepository } from './loan.repository.contract';

@Service()
export class LoanHttpRepository extends LoanRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/loans`;

  override findMyLoans(abortSignal?: AbortSignal): Promise<LoanDTO[]> {
    return sendRequest(
      this.http.get<LoanDTO[]>(`${this.url}/me`, { timeout: 20_000 }),
      abortSignal,
    );
  }

  // No abortSignal: cancelling a POST does not undo it
  override reserve(itemId: string): Promise<LoanDTO> {
    return sendRequest(this.http.post<LoanDTO>(this.url, { item_id: itemId }, { timeout: 20_000 }));
  }

  override runAction(id: string, action: LoanAction): Promise<LoanDTO> {
    return sendRequest(
      this.http.post<LoanDTO>(`${this.url}/${id}/actions`, { action }, { timeout: 20_000 }),
    );
  }

  // "return" is a reserved word, hence the name
  override returnLoan(id: string): Promise<LoanDTO> {
    return sendRequest(
      this.http.post<LoanDTO>(`${this.url}/${id}/return`, null, { timeout: 20_000 }),
    );
  }
}
