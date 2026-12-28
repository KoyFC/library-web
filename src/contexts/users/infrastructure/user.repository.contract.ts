import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';

export abstract class UserRepository {
  abstract getCurrentUser(): Promise<PublicUserDTO>;
}
