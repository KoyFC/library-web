import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { getReturnUrl } from '#app/routes/return-url';
import { ToastService } from '#app/services/toast/toast.service';
import { LoginUseCase } from '#contexts/auth/application/usecases/login.usecase';
import { Credentials } from '#contexts/auth/domain/entities/credentials.entity';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

@Component({
  imports: [FormField, RouterLink, TextInput],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly loginUseCase = inject(LoginUseCase);
  private readonly toastService = inject(ToastService);

  private readonly loginModel = signal<Credentials>({ email: '', password: '' });

  protected readonly errorMessage = signal(
    this.route.snapshot.queryParamMap.has('expired') ? 'Your session has expired' : '',
  );

  protected readonly loginForm = form(this.loginModel, (schema) => {
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
    required(schema.password, { message: 'Password is required' });
  });

  protected handleLogin(event: Event): void {
    event.preventDefault();

    // Marks every field as touched and only runs if the form is valid
    submit(this.loginForm, async () => {
      this.errorMessage.set('');
      try {
        await this.loginUseCase.execute(this.loginModel());
        this.toastService.showSuccess('Logged in successfully');
        const returnUrl = getReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
        await this.router.navigateByUrl(returnUrl ?? '/catalog');
      } catch (error) {
        this.errorMessage.set(error instanceof ApiError ? error.message : 'Something went wrong');
      }
    });
  }
}
