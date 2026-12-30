import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  maxLength,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { getReturnUrl } from '#app/routes/return-url';
import { ToastService } from '#app/services/toast/toast.service';
import { RegisterUseCase } from '#contexts/auth/application/usecases/register.usecase';
import { ApiError } from '#contexts/shared/domain/errors/api.error';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';

@Component({
  imports: [FormField, RouterLink, TextInput],
  selector: 'app-register',
  templateUrl: './register.html',
})
export class Register {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly registerUseCase = inject(RegisterUseCase);
  private readonly toastService = inject(ToastService);

  private readonly registerModel = signal<CreateUser>({ name: '', email: '', password: '' });

  protected readonly errorMessage = signal('');

  // Same limits as the API
  protected readonly registerForm = form(this.registerModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    maxLength(schema.name, 100, { message: 'Name is too long' });
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 8, { message: 'Use at least 8 characters' });
    maxLength(schema.password, 128, { message: 'Use at most 128 characters' });
  });

  protected handleRegister(event: Event): void {
    event.preventDefault();

    submit(this.registerForm, async () => {
      this.errorMessage.set('');
      try {
        const loggedIn = await this.registerUseCase.execute(this.registerModel());
        // The use case already shows its own toasts when the login fails
        if (loggedIn) this.toastService.showSuccess('Account created successfully');
        if (loggedIn) {
          const returnUrl = getReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
          await this.router.navigateByUrl(returnUrl ?? '/catalog');
        } else {
          await this.router.navigate(['/auth/login'], { queryParamsHandling: 'preserve' });
        }
      } catch (error) {
        this.errorMessage.set(error instanceof ApiError ? error.message : 'Something went wrong');
      }
    });
  }
}
