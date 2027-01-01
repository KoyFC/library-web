import { UserRole } from './user.entity';

// Only what an admin changed. The API uses the same names
export type UserChanges = {
  name?: string;
  email?: string;
  role?: UserRole;
};
