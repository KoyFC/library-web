import { inject, Service } from '@angular/core';
import { ToastService } from '#app/services/toast/toast.service';
import { AuthService } from '#contexts/auth/application/auth.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { toApiError } from '#contexts/shared/infrastructure/to-api-error';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';
import { LoginUseCase } from './login.usecase';

@Service()
export class RegisterUseCase extends UseCase<CreateUser, boolean> {
  private readonly authService = inject(AuthService);
  private readonly loginUseCase = inject(LoginUseCase);
  private readonly toastService = inject(ToastService);

  // false means the account exists but the automatic login failed
  override async execute(user: CreateUser): Promise<boolean> {
    await this.authService.register(user);
    try {
      await this.loginUseCase.execute({ email: user.email, password: user.password });
      return true;
    } catch (error) {
      this.toastService.showSuccess('Account created. You can log in now');
      // No form shows this login error
      this.toastService.showError(toApiError(error).message);
      return false;
    }
  }
}
