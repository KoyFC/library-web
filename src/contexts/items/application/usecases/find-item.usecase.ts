import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type FindItemInput = {
  id: string;
  abortSignal: AbortSignal;
};

@Service()
export class FindItemUseCase extends UseCase<FindItemInput, Item> {
  private readonly itemService = inject(ItemService);

  override execute({ id, abortSignal }: FindItemInput): Promise<Item> {
    return this.itemService.findItemById(id, abortSignal);
  }
}
