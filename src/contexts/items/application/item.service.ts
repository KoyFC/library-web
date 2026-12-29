import { inject, Service } from '@angular/core';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemMapper } from '#contexts/items/domain/mappers/item.mapper';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';

@Service()
export class ItemService {
  private readonly repository = inject(ItemRepository);
  private readonly mapper = new ItemMapper();

  async findItems(query: ItemQuery, abortSignal?: AbortSignal): Promise<Item[]> {
    const dtos = await this.repository.findItems(query, abortSignal);
    return dtos.map((dto) => this.mapper.toEntity(dto));
  }
}
