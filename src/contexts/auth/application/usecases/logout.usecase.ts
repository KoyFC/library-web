import { inject, Service } from '@angular/core';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { AuthService } from '#contexts/auth/application/auth.service';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class LogoutUseCase extends UseCase<void, void> {
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);
  private readonly sessionLock = inject(SessionLock);

  override async execute(): Promise<void> {
    // Waits for a renewal in progress, so it cannot bring the session back
    const session = await this.sessionLock.run(async () => {
      const savedSession = this.sessionService.reload();
      this.sessionService.clear();
      return savedSession;
    });
    if (!session) return;

    try {
      await this.authService.logout(session.refreshToken);
    } catch {
      // Already logged out in this browser
    }
  }
}
