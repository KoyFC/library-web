import { PublicUserDTO } from './public-user.dto';

export type UserPageDTO = {
  users: PublicUserDTO[];
  total: number;
};
