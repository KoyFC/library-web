import { Item } from './item.entity';

// This is what an admin writes and the API adds the rest
export type NewItem = Pick<Item, 'type' | 'title' | 'creator' | 'description' | 'totalCopies'>;
