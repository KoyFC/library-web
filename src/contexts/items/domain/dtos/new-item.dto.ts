import { ItemDTO } from './item.dto';

// The body of POST and PUT
export type NewItemDTO = Pick<
  ItemDTO,
  'type' | 'title' | 'creator' | 'description' | 'total_copies'
>;
