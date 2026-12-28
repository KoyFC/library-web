import { inject, Service } from '@angular/core';
import { Credentials } from '#contexts/auth/domain/entities/credentials.entity';
import { Session } from '#contexts/auth/domain/entities/session.entity';
import { SessionTokens } from '#contexts/auth/domain/entities/session-tokens.entity';
import { CredentialsMapper } from '#contexts/auth/domain/mappers/credentials.mapper';
import { SessionMapper } from '#contexts/auth/domain/mappers/session.mapper';
import { SessionTokensMapper } from '#contexts/auth/domain/mappers/session-tokens.mapper';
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
  private readonly sessionTokensMapper = new SessionTokensMapper();
  private readonly createUserMapper = new CreateUserMapper();
  private readonly userMapper = new PublicUserMapper();

  async register(user: CreateUser): Promise<User> {
    const dto = await this.repository.register(this.createUserMapper.toDTO(user));
    return this.userMapper.toEntity(dto);
  }

  async login(credentials: Credentials): Promise<Session> {
    const dto = await this.repository.login(this.credentialsMapper.toDTO(credentials));
    return this.sessionMapper.toEntity(dto);
  }

  async refreshTokens(refreshToken: string): Promise<SessionTokens> {
    const dto = await this.repository.refreshTokens(refreshToken);
    return this.sessionTokensMapper.toEntity(dto);
  }

  logout(refreshToken: string): Promise<void> {
    return this.repository.logout(refreshToken);
  }
}
