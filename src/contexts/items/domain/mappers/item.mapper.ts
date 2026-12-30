import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { Item } from '#contexts/items/domain/entities/item.entity';

export class ItemMapper implements Mapper<Item, ItemDTO> {
  toDTO(entity: Item): ItemDTO {
    const { totalCopies, availableCopies, createdAt, hiddenAt, fetchedAt, ...rest } = entity;
    return {
      ...rest,
      total_copies: totalCopies,
      available_copies: availableCopies,
      created_at: createdAt.toISOString(),
      hidden_at: hiddenAt?.toISOString() ?? null,
    };
  }

  toEntity(dto: ItemDTO): Item {
    const { total_copies, available_copies, created_at, hidden_at, ...rest } = dto;
    return {
      ...rest,
      totalCopies: total_copies,
      availableCopies: available_copies,
      createdAt: new Date(created_at),
      hiddenAt: hidden_at ? new Date(hidden_at) : null,
      fetchedAt: new Date(),
    };
  }
}
