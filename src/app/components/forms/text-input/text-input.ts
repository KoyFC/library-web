import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';

@Component({
  selector: 'app-text-input',
  styleUrl: './text-input.css',
  templateUrl: './text-input.html',
})
export class TextInput implements FormValueControl<string> {
  // Filled in by [formField]
  readonly value = model('');
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();

  // Set by the parent
  readonly label = input.required<string>();
  readonly type = input<'text' | 'email' | 'password' | 'search' | 'number'>('text');
  readonly autocomplete = input('off');

  // Waits until the user leaves the field or tries to submit
  protected readonly showErrors = computed(() => this.touched() && this.invalid());
}
