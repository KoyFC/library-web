import { inject, Service } from '@angular/core';
import { SessionService } from '#app/services/session/session.service';
import { AuthService } from '#contexts/auth/application/auth.service';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class LogoutUseCase extends UseCase<void, void> {
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);

  override async execute(): Promise<void> {
    const refreshToken = this.sessionService.getRefreshToken();
    this.sessionService.clear();
    if (!refreshToken) return;

    try {
      await this.authService.logout(refreshToken);
    } catch {
      // Already logged out in this browser
    }
  }
}
