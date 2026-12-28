import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class FindCatalogItemsUseCase extends UseCase<void, Item[]> {
  private readonly itemService = inject(ItemService);

  // Without hidden, the API also sends hidden items to admins
  override execute(): Promise<Item[]> {
    return this.itemService.findItems({ hidden: false });
  }
}
