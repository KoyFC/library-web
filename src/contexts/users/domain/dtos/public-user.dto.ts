import { UserRole } from '../entities/user.entity';

export type PublicUserDTO = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at: string;
};
