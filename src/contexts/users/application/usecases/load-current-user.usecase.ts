import { inject, Service } from '@angular/core';
import { SessionService } from '#app/services/session/session.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';

@Service()
export class LoadCurrentUserUseCase extends UseCase<void, void> {
  private readonly userService = inject(UserService);
  private readonly sessionService = inject(SessionService);

  override async execute(): Promise<void> {
    if (!this.sessionService.isAuthenticated()) return;

    try {
      const user = await this.userService.getCurrentUser();
      const saved = this.sessionService.reload();
      // The session may have changed while waiting
      if (saved?.user.id === user.id) this.sessionService.save({ ...saved, user });
    } catch {
      // Keeps showing the saved user
    }
  }
}
