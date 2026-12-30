import { Component, input, output, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required, submit } from '@angular/forms/signals';
import { TextInput } from '#app/components/forms/text-input/text-input';

// Asks why before rejecting. The reason is shown to the member
@Component({
  imports: [FormField, TextInput],
  selector: 'app-reject-form',
  styleUrl: './reject-form.css',
  templateUrl: './reject-form.html',
})
export class RejectForm {
  readonly disabled = input(false);
  readonly rejected = output<string>();
  readonly closed = output<void>();

  private readonly model = signal({ reason: '' });

  protected readonly rejectForm = form(this.model, (schema) => {
    // At least one character that is not a space
    pattern(schema.reason, /\S/, { message: 'Write a reason' });
    required(schema.reason, { message: 'Write a reason' });
    maxLength(schema.reason, 500, { message: 'Use up to 500 characters' });
  });

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    submit(this.rejectForm, async () => this.rejected.emit(this.model().reason.trim()));
  }
}
