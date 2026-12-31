import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { ItemPageDTO } from '#contexts/items/domain/dtos/item-page.dto';
import { ItemUpdateDTO, NewItemDTO } from '#contexts/items/domain/dtos/new-item.dto';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';

export abstract class ItemRepository {
  abstract findItemPage(query: ItemQuery, abortSignal?: AbortSignal): Promise<ItemPageDTO>;
  abstract findItemById(id: string, abortSignal?: AbortSignal): Promise<ItemDTO>;
  abstract createItem(newItem: NewItemDTO): Promise<ItemDTO>;
  abstract updateItem(id: string, itemUpdate: ItemUpdateDTO): Promise<ItemDTO>;
  abstract hideItem(id: string): Promise<void>;
  abstract restoreItem(id: string): Promise<ItemDTO>;
  abstract deleteItemPermanently(id: string, force: boolean): Promise<void>;
}
