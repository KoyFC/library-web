import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { environment } from '#environment';
import { toApiError } from '#contexts/shared/infrastructure/to-api-error';
import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { CredentialsDTO } from '#contexts/auth/domain/dtos/credentials.dto';
import { SessionDTO } from '#contexts/auth/domain/dtos/session.dto';
import { AuthRepository } from './auth.repository.contract';

@Service()
export class AuthHttpRepository extends AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  override register(user: CreateUserDTO): Promise<PublicUserDTO> {
    return this.send(this.http.post<PublicUserDTO>(`${this.url}/register`, user));
  }

  override login(credentials: CredentialsDTO): Promise<SessionDTO> {
    return this.send(this.http.post<SessionDTO>(`${this.url}/login`, credentials));
  }

  override logout(refreshToken: string): Promise<void> {
    return this.send(this.http.post<void>(`${this.url}/logout`, { refresh_token: refreshToken }));
  }

  // Turns the Observable into a Promise, with our own error type
  private async send<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      throw toApiError(error);
    }
  }
}
