import { ItemDTO } from './item.dto';

export type ItemPageDTO = {
  items: ItemDTO[];
  total: number;
};
