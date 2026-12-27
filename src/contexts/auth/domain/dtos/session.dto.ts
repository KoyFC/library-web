import { PublicUserDTO } from '../../../users/domain/dtos/public-user.dto';

export type SessionDTO = {
  token: string;
  refresh_token: string;
  user: PublicUserDTO;
};
