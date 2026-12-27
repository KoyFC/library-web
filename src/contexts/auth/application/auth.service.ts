import { inject, Service } from '@angular/core';
import { Credentials } from '../domain/entities/credentials.entity';
import { Session } from '../domain/entities/session.entity';
import { CredentialsMapper } from '../domain/mappers/credentials.mapper';
import { SessionMapper } from '../domain/mappers/session.mapper';
import { AuthRepository } from '../infrastructure/auth.repository.contract';

@Service()
export class AuthService {
  private readonly repository = inject(AuthRepository);
  private readonly credentialsMapper = new CredentialsMapper();
  private readonly sessionMapper = new SessionMapper();

  login(credentials: Credentials): Promise<Session> {
    return this.repository
      .login(this.credentialsMapper.toDTO(credentials))
      .then((dto) => this.sessionMapper.toEntity(dto));
  }
}
