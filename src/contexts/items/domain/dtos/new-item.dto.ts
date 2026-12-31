import { ItemDTO } from './item.dto';

// The body of POST and PUT
export type NewItemDTO = Pick<
  ItemDTO,
  'type' | 'title' | 'creator' | 'description' | 'total_copies'
>;

// The body of PUT, with the total the admin saw
export type ItemUpdateDTO = NewItemDTO & { expected_total_copies: number };
