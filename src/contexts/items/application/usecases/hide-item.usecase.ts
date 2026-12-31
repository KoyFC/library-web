import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { UseCase } from '#contexts/shared/application/usecase';

@Service()
export class HideItemUseCase extends UseCase<string, void> {
  private readonly itemService = inject(ItemService);

  override execute(id: string): Promise<void> {
    return this.itemService.hideItem(id);
  }
}
