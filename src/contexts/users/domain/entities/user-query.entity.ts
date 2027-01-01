import { UserRole } from './user.entity';

export type UserQuery = {
  search?: string;
  role?: UserRole;
  limit?: number;
  offset?: number;
};
