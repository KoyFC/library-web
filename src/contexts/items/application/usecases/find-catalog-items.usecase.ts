import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type FindCatalogItemsInput = {
  query: ItemQuery;
  abortSignal: AbortSignal;
};

@Service()
export class FindCatalogItemsUseCase extends UseCase<FindCatalogItemsInput, Item[]> {
  private readonly itemService = inject(ItemService);

  // Without hidden, the API also sends hidden items to admins
  override execute({ query, abortSignal }: FindCatalogItemsInput): Promise<Item[]> {
    return this.itemService.findItems({ ...query, hidden: false }, abortSignal);
  }
}
