import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { UseCase } from '#contexts/shared/application/usecase';

export type DeleteItemInput = {
  id: string;
  // Also delete it with copies out
  force: boolean;
};

@Service()
export class DeleteItemUseCase extends UseCase<DeleteItemInput, void> {
  private readonly itemService = inject(ItemService);

  override execute({ id, force }: DeleteItemInput): Promise<void> {
    return this.itemService.deleteItemPermanently(id, force);
  }
}
