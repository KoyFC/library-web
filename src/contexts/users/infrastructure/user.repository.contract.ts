import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { PasswordChangeDTO } from '#contexts/users/domain/dtos/password-change.dto';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { UserPageDTO } from '#contexts/users/domain/dtos/user-page.dto';
import { UserChanges } from '#contexts/users/domain/entities/user-changes.entity';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';

export abstract class UserRepository {
  abstract getCurrentUser(): Promise<PublicUserDTO>;
  abstract findUserPage(query: UserQuery, abortSignal?: AbortSignal): Promise<UserPageDTO>;

  abstract createUser(newUser: CreateUserDTO): Promise<PublicUserDTO>;

  abstract findUserById(id: string, abortSignal?: AbortSignal): Promise<PublicUserDTO>;
  abstract updateUser(id: string, changes: UserChanges): Promise<PublicUserDTO>;

  abstract changePassword(passwordChange: PasswordChangeDTO): Promise<void>;
}
