import { inject, Service, signal } from '@angular/core';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';

@Service()
export class LoadCurrentUserUseCase extends UseCase<void, void> {
  private readonly userService = inject(UserService);
  private readonly sessionService = inject(SessionService);
  private readonly sessionLock = inject(SessionLock);
  private readonly isLoadingUser = signal(false);

  readonly loadingUser = this.isLoadingUser.asReadonly();

  override async execute(): Promise<void> {
    if (!this.sessionService.isAuthenticated()) return;

    this.isLoadingUser.set(true);
    try {
      const user = await this.userService.getCurrentUser();
      await this.sessionLock.run(async () => {
        const savedSession = this.sessionService.reload();
        // The session may have changed while waiting
        if (savedSession?.user.id === user.id) this.sessionService.save({ ...savedSession, user });
      });
    } catch {
      // Keeps showing the saved user
    } finally {
      this.isLoadingUser.set(false);
    }
  }
}
