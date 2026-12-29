import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';

export abstract class ItemRepository {
  abstract findItems(query: ItemQuery, abortSignal?: AbortSignal): Promise<ItemDTO[]>;
}
