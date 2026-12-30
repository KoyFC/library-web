import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';
import { getReturnUrl } from '#app/routes/return-url';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { AuthService } from '#contexts/auth/application/auth.service';
import { Session } from '#contexts/auth/domain/entities/session.entity';
import { UseCase } from '#contexts/shared/application/usecase';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

@Service()
export class RenewSessionUseCase extends UseCase<Session, string | undefined> {
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);
  private readonly sessionLock = inject(SessionLock);
  private readonly router = inject(Router);

  // Receives the session the API rejected and returns a valid token
  // undefined means there is no session to continue
  override execute(rejectedSession: Session): Promise<string | undefined> {
    return this.sessionLock.run(async () => {
      const savedSession = this.sessionService.reload();
      if (!savedSession || savedSession.user.id !== rejectedSession.user.id) return undefined;
      // Another request or tab already renewed it
      if (savedSession.token !== rejectedSession.token) return savedSession.token;
      return this.renewTokens(savedSession);
    });
  }

  private async renewTokens(session: Session): Promise<string | undefined> {
    try {
      const tokens = await this.authService.refreshTokens(session.refreshToken);
      this.sessionService.save({ ...session, ...tokens });
      return tokens.token;
    } catch (error) {
      // Only a 401 ends the session, the network may come back
      if (!(error instanceof ApiError) || error.status !== 401) throw error;

      this.sessionService.clear();
      // Not awaited, so the lock does not wait for the next page
      // On the first load the address is not in router.url yet
      const url = this.router.currentNavigation()?.extractedUrl.toString() ?? this.router.url;
      const returnUrl = getReturnUrl(url);
      this.router.navigate(['/auth/login'], { queryParams: { expired: true, returnUrl } });
      return undefined;
    }
  }
}
