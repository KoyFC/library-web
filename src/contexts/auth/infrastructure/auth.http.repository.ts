import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { CredentialsDTO } from '#contexts/auth/domain/dtos/credentials.dto';
import { SessionDTO } from '#contexts/auth/domain/dtos/session.dto';
import { SessionTokensDTO } from '#contexts/auth/domain/dtos/session-tokens.dto';
import { AuthRepository } from './auth.repository.contract';

@Service()
export class AuthHttpRepository extends AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  override register(user: CreateUserDTO): Promise<PublicUserDTO> {
    return sendRequest(this.http.post<PublicUserDTO>(`${this.url}/register`, user));
  }

  override login(credentials: CredentialsDTO): Promise<SessionDTO> {
    return sendRequest(this.http.post<SessionDTO>(`${this.url}/login`, credentials));
  }

  override refreshTokens(refreshToken: string): Promise<SessionTokensDTO> {
    return sendRequest(
      this.http.post<SessionTokensDTO>(
        `${this.url}/refresh`,
        { refresh_token: refreshToken },
        // Other tabs and the logout wait for this
        { timeout: 20_000 },
      ),
    );
  }

  override logout(refreshToken: string): Promise<void> {
    return sendRequest(this.http.post<void>(`${this.url}/logout`, { refresh_token: refreshToken }));
  }
}
