import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class RestoreItemUseCase extends UseCase<string, Item> {
  private readonly itemService = inject(ItemService);

  override execute(id: string): Promise<Item> {
    return this.itemService.restoreItem(id);
  }
}
