import { Component, input, signal } from '@angular/core';
import { form, FormField, pattern, required, submit } from '@angular/forms/signals';
import { SelectInput } from '#app/components/forms/select-input/select-input';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { TextareaInput } from '#app/components/forms/textarea-input/textarea-input';
import { TYPE_LABELS } from '#app/components/item-card/item-card';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';

// Everything is text, like the fields on screen
type ItemFormValues = {
  type: string;
  title: string;
  creator: string;
  description: string;
  totalCopies: string;
};

const EMPTY_ITEM: ItemFormValues = {
  type: 'book',
  title: '',
  creator: '',
  description: '',
  totalCopies: '1',
};

@Component({
  imports: [FormField, SelectInput, TextInput, TextareaInput],
  selector: 'app-item-form',
  templateUrl: './item-form.html',
})
export class ItemForm {
  readonly submitLabel = input.required<string>();
  // A function and not an output, so the form can wait until it ends
  readonly save = input.required<(newItem: NewItem) => Promise<void>>();

  protected readonly typeOptions = Object.entries(TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  private readonly formValues = signal<ItemFormValues>(EMPTY_ITEM);

  protected readonly itemForm = form(this.formValues, (schema) => {
    // The API rejects texts with only spaces
    required(schema.title, { message: 'Title is required' });
    pattern(schema.title, /\S/, { message: 'Title is required' });
    required(schema.creator, { message: 'Author is required' });
    pattern(schema.creator, /\S/, { message: 'Author is required' });
    required(schema.totalCopies, { message: 'Total copies is required' });
    pattern(schema.totalCopies, /^\d{1,4}$/, { message: 'Use a whole number from 0 to 9999' });
  });

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    // While this runs, submit() ignores another one
    submit(this.itemForm, async () => this.save()(toNewItem(this.formValues())));
  }
}

function toNewItem(values: ItemFormValues): NewItem {
  return {
    type: values.type === 'game' ? 'game' : 'book',
    title: values.title.trim(),
    creator: values.creator.trim(),
    description: values.description.trim() || null,
    totalCopies: Number(values.totalCopies),
  };
}
