import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { ItemFilters } from '#contexts/items/domain/entities/item-filters.entity';

export abstract class ItemRepository {
  abstract findItems(filters: ItemFilters, abortSignal?: AbortSignal): Promise<ItemDTO[]>;
}
