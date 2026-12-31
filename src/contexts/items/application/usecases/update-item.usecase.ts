import { inject, Service } from '@angular/core';
import { ItemService } from '#contexts/items/application/item.service';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';
import { UseCase } from '#contexts/shared/application/usecase';

export type UpdateItemInput = {
  id: string;
  newItem: NewItem;
  expectedTotalCopies: number;
};

@Service()
export class UpdateItemUseCase extends UseCase<UpdateItemInput, Item> {
  private readonly itemService = inject(ItemService);

  override execute({ id, newItem, expectedTotalCopies }: UpdateItemInput): Promise<Item> {
    return this.itemService.updateItem(id, newItem, expectedTotalCopies);
  }
}
