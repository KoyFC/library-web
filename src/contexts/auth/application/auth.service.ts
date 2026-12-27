import { inject, Service } from '@angular/core';
import { Credentials } from '#contexts/auth/domain/entities/credentials.entity';
import { Session } from '#contexts/auth/domain/entities/session.entity';
import { CredentialsMapper } from '#contexts/auth/domain/mappers/credentials.mapper';
import { SessionMapper } from '#contexts/auth/domain/mappers/session.mapper';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';
import { User } from '#contexts/users/domain/entities/user.entity';
import { CreateUserMapper } from '#contexts/users/domain/mappers/create-user.mapper';
import { PublicUserMapper } from '#contexts/users/domain/mappers/public-user.mapper';

@Service()
export class AuthService {
  private readonly repository = inject(AuthRepository);
  private readonly credentialsMapper = new CredentialsMapper();
  private readonly sessionMapper = new SessionMapper();
  private readonly createUserMapper = new CreateUserMapper();
  private readonly userMapper = new PublicUserMapper();

  register(user: CreateUser): Promise<User> {
    return this.repository
      .register(this.createUserMapper.toDTO(user))
      .then((dto) => this.userMapper.toEntity(dto));
  }

  login(credentials: Credentials): Promise<Session> {
    return this.repository
      .login(this.credentialsMapper.toDTO(credentials))
      .then((dto) => this.sessionMapper.toEntity(dto));
  }

  logout(refreshToken: string): Promise<void> {
    return this.repository.logout(refreshToken);
  }
}
