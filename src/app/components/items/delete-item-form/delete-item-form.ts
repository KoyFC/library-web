import { Component, computed, input, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { Item } from '#contexts/items/domain/entities/item.entity';

// Explains what is going to be lost, and asks to write the title
@Component({
  imports: [FormField, TextInput],
  selector: 'app-delete-item-form',
  styleUrl: './delete-item-form.css',
  templateUrl: './delete-item-form.html',
})
export class DeleteItemForm {
  readonly item = input.required<Item>();
  readonly disabled = input(false);
  readonly confirmed = output<void>();
  readonly closed = output<void>();

  private readonly formValues = signal({ title: '' });
  protected readonly titleForm = form(this.formValues);

  // Copies on loan or reserved
  protected readonly copiesOut = computed(
    () => this.item().totalCopies - this.item().availableCopies,
  );

  protected readonly matches = computed(
    () => normalize(this.formValues().title) === normalize(this.item().title),
  );

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    if (this.matches() && !this.disabled()) this.confirmed.emit();
  }
}

// Capitals and accents count, extra spaces do not
function normalize(text: string): string {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ');
}
