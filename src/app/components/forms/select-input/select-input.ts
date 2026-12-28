import { Component, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

export type SelectOption = {
  value: string;
  label: string;
};

@Component({
  selector: 'app-select-input',
  templateUrl: './select-input.html',
})
export class SelectInput implements FormValueControl<string> {
  // Filled in by [formField]
  readonly value = model('');
  readonly touch = output<void>();

  // Set by the parent
  readonly label = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();
}
