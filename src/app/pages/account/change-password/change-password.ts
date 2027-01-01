import { Component, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  maxLength,
  minLength,
  required,
  submit,
  validate
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { ApiError } from '#contexts/shared/domain/errors/api.error';
import { ChangePasswordUseCase } from '#contexts/users/application/usecases/change-password.usecase';

@Component({
  imports: [FormField, TextInput],
  selector: 'app-change-password',
  templateUrl: './change-password.html'
})
export class ChangePassword {
  private readonly router = inject(Router);
  private readonly changePasswordUseCase = inject(ChangePasswordUseCase);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  protected readonly maybeChanged = signal(false);

  private readonly passwordModel = signal({
    currentPassword: '',
    newPassword: '',
    repeatedPassword: ''
  });

  // Same limits as the API
  protected readonly passwordForm = form(this.passwordModel, (schema) => {
    required(schema.currentPassword, { message: 'Write your current password' });
    required(schema.newPassword, { message: 'Write a new password' });
    minLength(schema.newPassword, 8, { message: 'Use at least 8 characters' });
    maxLength(schema.newPassword, 128, { message: 'Use at most 128 characters' });
    validate(schema.repeatedPassword, ({ value, valueOf }) =>
      value() === valueOf(schema.newPassword)
        ? undefined
        : { kind: 'mismatch', message: 'The passwords do not match' }
    );
  });

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    // While this runs, submit() ignores another one
    submit(this.passwordForm, async () => this.changePassword());
  }

  private async changePassword(): Promise<void> {
    this.maybeChanged.set(false);
    // Sent as written, spaces can be part of a password
    const { currentPassword, newPassword } = this.passwordModel();
    try {
      await this.changePasswordUseCase.execute({ currentPassword, newPassword });
      this.toastService.showSuccess('Password changed');
      // Leaving the page shows it is done. Awaited, so the button stays blocked
      await this.router.navigate(['/catalog'], { replaceUrl: true });
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
      // No clear answer: the password may be the new one
      this.maybeChanged.set(error.status === 0 || error.status >= 500);
    }
  }
}
