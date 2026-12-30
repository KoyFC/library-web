import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Item, ItemType } from '#contexts/items/domain/entities/item.entity';

export const TYPE_LABELS: Record<ItemType, string> = { book: 'Book', game: 'Videogame' };

@Component({
  imports: [RouterLink],
  selector: 'app-item-card',
  styleUrl: './item-card.css',
  templateUrl: './item-card.html',
})
export class ItemCard {
  readonly item = input.required<Item>();

  protected readonly typeLabel = computed(() => TYPE_LABELS[this.item().type]);

  protected readonly availabilityLabel = computed(() => {
    const { availableCopies, totalCopies } = this.item();
    return availableCopies > 0 ? `${availableCopies} of ${totalCopies} available` : 'Not available';
  });
}
