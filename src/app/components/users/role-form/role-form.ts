import { Component, computed, input, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { UserRole } from '#contexts/users/domain/entities/user.entity';

// Explains what is going to change, and asks to write the email
@Component({
  imports: [FormField, TextInput],
  selector: 'app-role-form',
  styleUrl: './role-form.css',
  templateUrl: './role-form.html'
})
export class RoleForm {
  readonly name = input.required<string>();
  readonly email = input.required<string>();
  // The role the user has now
  readonly role = input.required<UserRole>();
  readonly disabled = input(false);
  readonly confirmed = output<void>();
  readonly closed = output<void>();

  private readonly formValues = signal({ email: '' });
  protected readonly confirmForm = form(this.formValues);

  // Capitals do not count in an email
  protected readonly matches = computed(
    () => this.formValues().email.trim().toLowerCase() === this.email().toLowerCase()
  );

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    if (this.matches() && !this.disabled()) this.confirmed.emit();
  }
}
