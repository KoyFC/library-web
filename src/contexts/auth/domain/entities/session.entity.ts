import { User } from '#contexts/users/domain/entities/user.entity';

export type Session = {
  token: string;
  refreshToken: string;
  user: User;
};
