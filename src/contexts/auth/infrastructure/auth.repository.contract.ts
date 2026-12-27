import { CredentialsDTO } from '../domain/dtos/credentials.dto';
import { SessionDTO } from '../domain/dtos/session.dto';

export abstract class AuthRepository {
  abstract login(credentials: CredentialsDTO): Promise<SessionDTO>;
}
