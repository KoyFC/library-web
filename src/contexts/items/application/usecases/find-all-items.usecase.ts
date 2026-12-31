import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type FindAllItemsInput = {
  query: ItemQuery;
  abortSignal: AbortSignal;
};

@Service()
export class FindAllItemsUseCase extends UseCase<FindAllItemsInput, ItemPage> {
  private readonly itemService = inject(ItemService);

  // For admins: unlike the catalog, hidden items can come too
  override execute({ query, abortSignal }: FindAllItemsInput): Promise<ItemPage> {
    return this.itemService.findItemPage(query, abortSignal);
  }
}
