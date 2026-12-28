import { SessionTokensDTO } from '#contexts/auth/domain/dtos/session-tokens.dto';
import { CredentialsDTO } from '#contexts/auth/domain/dtos/credentials.dto';
import { SessionDTO } from '#contexts/auth/domain/dtos/session.dto';
import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';

export abstract class AuthRepository {
  abstract register(user: CreateUserDTO): Promise<PublicUserDTO>;
  abstract login(credentials: CredentialsDTO): Promise<SessionDTO>;
  abstract refreshTokens(refreshToken: string): Promise<SessionTokensDTO>;
  abstract logout(refreshToken: string): Promise<void>;
}
