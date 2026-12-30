import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { LoanAction } from '#contexts/loans/domain/entities/loan.entity';
import { LoanDTO, LoanWithUserDTO } from '#contexts/loans/domain/dtos/loan.dto';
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

  override findAll(abortSignal?: AbortSignal): Promise<LoanWithUserDTO[]> {
    return sendRequest(
      this.http.get<LoanWithUserDTO[]>(this.url, { timeout: 20_000 }),
      abortSignal,
    );
  }

  override runAction(id: string, action: LoanAction, reason?: string): Promise<LoanDTO> {
    const url = `${this.url}/${id}/actions`;
    return sendRequest(this.http.post<LoanDTO>(url, { action, reason }, { timeout: 20_000 }));
  }

  // "return" is a reserved word, hence the name
  override returnLoan(id: string): Promise<LoanDTO> {
    return sendRequest(
      this.http.post<LoanDTO>(`${this.url}/${id}/return`, null, { timeout: 20_000 }),
    );
  }
}
