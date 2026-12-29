import { inject, Service } from '@angular/core';
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemMapper } from '#contexts/items/domain/mappers/item.mapper';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';

@Service()
export class ItemService {
  private readonly repository = inject(ItemRepository);
  private readonly mapper = new ItemMapper();

  async findItemPage(query: ItemQuery, abortSignal?: AbortSignal): Promise<ItemPage> {
    const { items, total } = await this.repository.findItemPage(query, abortSignal);
    return { items: items.map((dto) => this.mapper.toEntity(dto)), total };
  }
}
