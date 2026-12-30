import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { ItemPageDTO } from '#contexts/items/domain/dtos/item-page.dto';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';

export abstract class ItemRepository {
  abstract findItemPage(query: ItemQuery, abortSignal?: AbortSignal): Promise<ItemPageDTO>;
  abstract findItemById(id: string, abortSignal?: AbortSignal): Promise<ItemDTO>;
}
