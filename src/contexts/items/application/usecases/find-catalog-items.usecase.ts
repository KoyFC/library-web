import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { ItemFilters } from '#contexts/items/domain/entities/item-filters.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type CatalogFilters = Omit<ItemFilters, 'hidden'>;

@Service()
export class FindCatalogItemsUseCase extends UseCase<CatalogFilters, Item[]> {
  private readonly itemService = inject(ItemService);

  // Without hidden, the API also sends hidden items to admins
  override execute(filters: CatalogFilters): Promise<Item[]> {
    return this.itemService.findItems({ ...filters, hidden: false });
  }
}
