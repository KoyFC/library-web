import { inject, Service } from '@angular/core';
import { AuthService } from '#contexts/auth/application/auth.service';
import { UseCase } from '#contexts/shared/application/usecase';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';
import { LoginUseCase } from './login.usecase';

@Service()
export class RegisterUseCase extends UseCase<CreateUser, boolean> {
  private readonly authService = inject(AuthService);
  private readonly loginUseCase = inject(LoginUseCase);

  // false means the account exists but the automatic login failed
  override async execute(user: CreateUser): Promise<boolean> {
    await this.authService.register(user);
    try {
      await this.loginUseCase.execute({ email: user.email, password: user.password });
      return true;
    } catch {
      return false;
    }
  }
}
