import { inject, Service } from '@angular/core';
import { SessionService } from '#app/services/session/session.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { Credentials } from '#contexts/auth/domain/entities/credentials.entity';
import { AuthService } from '#contexts/auth/application/auth.service';

@Service()
export class LoginUseCase extends UseCase<Credentials, void> {
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);

  // Errors are not caught here, so the form can show them
  override async execute(credentials: Credentials): Promise<void> {
    this.sessionService.start(await this.authService.login(credentials));
  }
}
