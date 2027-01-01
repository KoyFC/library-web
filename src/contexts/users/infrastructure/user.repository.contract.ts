import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { UserPageDTO } from '#contexts/users/domain/dtos/user-page.dto';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';

export abstract class UserRepository {
  abstract getCurrentUser(): Promise<PublicUserDTO>;
  abstract findUserPage(query: UserQuery, abortSignal?: AbortSignal): Promise<UserPageDTO>;

  abstract createUser(newUser: CreateUserDTO): Promise<PublicUserDTO>;
}
