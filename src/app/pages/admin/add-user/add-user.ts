import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  maxLength,
  minLength,
  pattern,
  required,
  submit,
  validate
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { ApiError } from '#contexts/shared/domain/errors/api.error';
import { CreateUserUseCase } from '#contexts/users/application/usecases/create-user.usecase';

@Component({
  imports: [FormField, RouterLink, TextInput],
  selector: 'app-add-user',
  templateUrl: './add-user.html'
})
export class AddUser {
  private readonly router = inject(Router);
  private readonly createUserUseCase = inject(CreateUserUseCase);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  protected readonly maybeCreated = signal(false);

  private readonly userModel = signal({
    name: '',
    email: '',
    password: '',
    repeatedPassword: ''
  });

  // Same limits as the API
  protected readonly userForm = form(this.userModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    pattern(schema.name, /\S/, { message: 'Name is required' });
    maxLength(schema.name, 100, { message: 'Name is too long' });
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 8, { message: 'Use at least 8 characters' });
    maxLength(schema.password, 128, { message: 'Use at most 128 characters' });
    // It is never shown, so a typo would leave an account nobody can use
    validate(schema.repeatedPassword, ({ value, valueOf }) =>
      value() === valueOf(schema.password)
        ? undefined
        : { kind: 'mismatch', message: 'The passwords do not match' }
    );
  });

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    // While this runs, submit() ignores another one
    submit(this.userForm, async () => this.createUser());
  }

  private async createUser(): Promise<void> {
    this.maybeCreated.set(false);
    const { name, email, password } = this.userModel();
    try {
      // The password is sent as written, spaces can be part of it
      await this.createUserUseCase.execute({ name: name.trim(), email: email.trim(), password });
      this.toastService.showSuccess('User created');
      // Awaited, so the button stays blocked until the page changes
      await this.router.navigate(['/admin/users'], { replaceUrl: true });
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
      // No clear answer: the user may exist
      this.maybeCreated.set(error.status === 0 || error.status >= 500);
    }
  }
}
