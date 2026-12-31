import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class CreateItemUseCase extends UseCase<NewItem, Item> {
  private readonly itemService = inject(ItemService);

  override execute(newItem: NewItem): Promise<Item> {
    return this.itemService.createItem(newItem);
  }
}
