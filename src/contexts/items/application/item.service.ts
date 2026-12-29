import { inject, Service } from '@angular/core';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { ItemFilters } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemMapper } from '#contexts/items/domain/mappers/item.mapper';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';

@Service()
export class ItemService {
  private readonly repository = inject(ItemRepository);
  private readonly mapper = new ItemMapper();

  async findItems(filters: ItemFilters, abortSignal?: AbortSignal): Promise<Item[]> {
    const dtos = await this.repository.findItems(filters, abortSignal);
    return dtos.map((dto) => this.mapper.toEntity(dto));
  }
}
