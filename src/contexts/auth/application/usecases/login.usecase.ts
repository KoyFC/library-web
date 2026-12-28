import { inject, Service } from '@angular/core';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { Credentials } from '#contexts/auth/domain/entities/credentials.entity';
import { AuthService } from '#contexts/auth/application/auth.service';

@Service()
export class LoginUseCase extends UseCase<Credentials, void> {
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);
  private readonly sessionLock = inject(SessionLock);

  // Errors are not caught here, so the form can show them
  override async execute(credentials: Credentials): Promise<void> {
    const session = await this.authService.login(credentials);
    await this.sessionLock.run(async () => this.sessionService.save(session));
  }
}
