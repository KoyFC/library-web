import { inject, Service } from '@angular/core';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';
import { ItemMapper } from '#contexts/items/domain/mappers/item.mapper';
import { NewItemMapper } from '#contexts/items/domain/mappers/new-item.mapper';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';

@Service()
export class ItemService {
  private readonly repository = inject(ItemRepository);
  private readonly mapper = new ItemMapper();
  private readonly newItemMapper = new NewItemMapper();

  async findItemPage(query: ItemQuery, abortSignal?: AbortSignal): Promise<ItemPage> {
    const { items, total } = await this.repository.findItemPage(query, abortSignal);
    return { items: items.map((dto) => this.mapper.toEntity(dto)), total };
  }

  async findItemById(id: string, abortSignal?: AbortSignal): Promise<Item> {
    return this.mapper.toEntity(await this.repository.findItemById(id, abortSignal));
  }

  async createItem(newItem: NewItem): Promise<Item> {
    const dto = this.newItemMapper.toDTO(newItem);
    return this.mapper.toEntity(await this.repository.createItem(dto));
  }

  async updateItem(id: string, newItem: NewItem, expectedTotalCopies: number): Promise<Item> {
    const dto = {
      ...this.newItemMapper.toDTO(newItem),
      expected_total_copies: expectedTotalCopies,
    };
    return this.mapper.toEntity(await this.repository.updateItem(id, dto));
  }

  hideItem(id: string): Promise<void> {
    return this.repository.hideItem(id);
  }

  deleteItemPermanently(id: string, force: boolean): Promise<void> {
    return this.repository.deleteItemPermanently(id, force);
  }

  async restoreItem(id: string): Promise<Item> {
    return this.mapper.toEntity(await this.repository.restoreItem(id));
  }
}
