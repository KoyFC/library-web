import { User } from '../../../users/domain/entities/user.entity';

export type Session = {
  token: string;
  refreshToken: string;
  user: User;
};
