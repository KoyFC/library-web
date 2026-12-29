import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type FindCatalogItemsInput = {
  query: ItemQuery;
  abortSignal: AbortSignal;
};

@Service()
export class FindCatalogItemsUseCase extends UseCase<FindCatalogItemsInput, ItemPage> {
  private readonly itemService = inject(ItemService);

  // Without hidden, the API also sends hidden items to admins
  override execute({ query, abortSignal }: FindCatalogItemsInput): Promise<ItemPage> {
    return this.itemService.findItemPage({ ...query, hidden: false }, abortSignal);
  }
}
