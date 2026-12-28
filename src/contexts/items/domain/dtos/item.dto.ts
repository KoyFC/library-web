import { ItemType } from '#contexts/items/domain/entities/item.entity';

export type ItemDTO = {
  id: string;
  type: ItemType;
  title: string;
  creator: string;
  description: string | null;
  total_copies: number;
  available_copies: number;
  created_at: string;
  hidden_at: string | null;
};
