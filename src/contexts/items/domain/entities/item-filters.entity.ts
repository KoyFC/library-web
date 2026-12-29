import { ItemType } from './item.entity';

export type ItemSort = 'title' | 'creator' | 'available' | 'added';
export type SortOrder = 'asc' | 'desc';

export type ItemFilters = {
  search?: string;
  type?: ItemType;
  available?: boolean;
  hidden?: boolean;
};

export type ItemQuery = ItemFilters & {
  sort?: ItemSort;
  order?: SortOrder;
  limit?: number;
  offset?: number;
};
