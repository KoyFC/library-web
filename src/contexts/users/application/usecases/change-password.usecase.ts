import { inject, Service } from '@angular/core';
import { SessionService } from '#app/services/session/session.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';
import { PasswordChange } from '#contexts/users/domain/entities/password-change.entity';

// The page only knows the passwords
export type ChangePasswordInput = Omit<PasswordChange, 'refreshToken'>;

@Service()
export class ChangePasswordUseCase extends UseCase<ChangePasswordInput, void> {
  private readonly userService = inject(UserService);
  private readonly sessionService = inject(SessionService);

  override execute(input: ChangePasswordInput): Promise<void> {
    // Read again: another tab may have logged in since
    const refreshToken = this.sessionService.reload()?.refreshToken ?? '';
    return this.userService.changePassword({ ...input, refreshToken });
  }
}
