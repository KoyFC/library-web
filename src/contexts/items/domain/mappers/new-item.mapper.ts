import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { NewItemDTO } from '#contexts/items/domain/dtos/new-item.dto';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';

export class NewItemMapper implements Mapper<NewItem, NewItemDTO> {
  toDTO({ totalCopies, ...rest }: NewItem): NewItemDTO {
    return { ...rest, total_copies: totalCopies };
  }

  toEntity({ total_copies, ...rest }: NewItemDTO): NewItem {
    return { ...rest, totalCopies: total_copies };
  }
}
