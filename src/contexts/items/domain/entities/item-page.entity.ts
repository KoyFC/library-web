import { Item } from './item.entity';

export type ItemPage = {
  items: Item[];
  // Every item that matches the filters, not only this page
  total: number;
};
