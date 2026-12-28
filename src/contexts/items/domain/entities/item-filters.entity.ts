import { ItemType } from './item.entity';

export type ItemFilters = {
  search?: string;
  type?: ItemType;
  available?: boolean;
  hidden?: boolean;
};
