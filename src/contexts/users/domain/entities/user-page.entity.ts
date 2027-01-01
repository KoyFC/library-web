import { User } from './user.entity';

export type UserPage = {
  users: User[];
  // Every user that matches the filters, not only this page
  total: number;
};
