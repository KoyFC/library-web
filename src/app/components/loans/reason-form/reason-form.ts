import { Component, input, output, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required, submit } from '@angular/forms/signals';
import { TextInput } from '#app/components/forms/text-input/text-input';

// Asks why before doing something. The member sees the reason
@Component({
  imports: [FormField, TextInput],
  selector: 'app-reason-form',
  styleUrl: './reason-form.css',
  templateUrl: './reason-form.html',
})
export class ReasonForm {
  readonly submitLabel = input.required<string>();
  readonly disabled = input(false);
  readonly submitted = output<string>();
  readonly closed = output<void>();

  private readonly model = signal({ reason: '' });

  protected readonly reasonForm = form(this.model, (schema) => {
    // At least one character that is not a space
    pattern(schema.reason, /\S/, { message: 'Write a reason' });
    required(schema.reason, { message: 'Write a reason' });
    maxLength(schema.reason, 500, { message: 'Use up to 500 characters' });
  });

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    submit(this.reasonForm, async () => this.submitted.emit(this.model().reason.trim()));
  }
}
