import { CredentialsDTO } from '#contexts/auth/domain/dtos/credentials.dto';
import { SessionDTO } from '#contexts/auth/domain/dtos/session.dto';

export abstract class AuthRepository {
  abstract login(credentials: CredentialsDTO): Promise<SessionDTO>;
  abstract logout(refreshToken: string): Promise<void>;
}
