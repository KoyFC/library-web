import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { toQueryParams } from '#contexts/shared/infrastructure/to-query-params';
import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { PasswordChangeDTO } from '#contexts/users/domain/dtos/password-change.dto';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { UserPageDTO } from '#contexts/users/domain/dtos/user-page.dto';
import { UserChanges } from '#contexts/users/domain/entities/user-changes.entity';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';
import { UserRepository } from './user.repository.contract';

@Service()
export class UserHttpRepository extends UserRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  override getCurrentUser(): Promise<PublicUserDTO> {
    return sendRequest(this.http.get<PublicUserDTO>(`${this.url}/me`));
  }

  override findUserPage(query: UserQuery, abortSignal?: AbortSignal): Promise<UserPageDTO> {
    return sendRequest(
      this.http.get<UserPageDTO>(this.url, {
        params: toQueryParams(query),
        // Without it, a request with no answer would load forever
        timeout: 20_000
      }),
      abortSignal
    );
  }

  // Cancelling a POST does not undo it so no abortSignal
  override createUser(newUser: CreateUserDTO): Promise<PublicUserDTO> {
    return sendRequest(this.http.post<PublicUserDTO>(this.url, newUser, { timeout: 20_000 }));
  }

  override findUserById(id: string, abortSignal?: AbortSignal): Promise<PublicUserDTO> {
    const url = `${this.url}/${encodeURIComponent(id)}`;
    return sendRequest(this.http.get<PublicUserDTO>(url, { timeout: 20_000 }), abortSignal);
  }

  override updateUser(id: string, changes: UserChanges): Promise<PublicUserDTO> {
    const url = `${this.url}/${encodeURIComponent(id)}`;
    return sendRequest(this.http.patch<PublicUserDTO>(url, changes, { timeout: 20_000 }));
  }

  override changePassword(passwordChange: PasswordChangeDTO): Promise<void> {
    const url = `${this.url}/me/password`;
    return sendRequest(this.http.post<void>(url, passwordChange, { timeout: 20_000 }));
  }
}
