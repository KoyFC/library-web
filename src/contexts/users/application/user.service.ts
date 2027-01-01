import { inject, Service } from '@angular/core';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';
import { PasswordChange } from '#contexts/users/domain/entities/password-change.entity';
import { User } from '#contexts/users/domain/entities/user.entity';
import { UserChanges } from '#contexts/users/domain/entities/user-changes.entity';
import { UserPage } from '#contexts/users/domain/entities/user-page.entity';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';
import { CreateUserMapper } from '#contexts/users/domain/mappers/create-user.mapper';
import { PasswordChangeMapper } from '#contexts/users/domain/mappers/password-change.mapper';
import { PublicUserMapper } from '#contexts/users/domain/mappers/public-user.mapper';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';

@Service()
export class UserService {
  private readonly repository = inject(UserRepository);
  private readonly mapper = new PublicUserMapper();
  private readonly createUserMapper = new CreateUserMapper();
  private readonly passwordChangeMapper = new PasswordChangeMapper();

  async getCurrentUser(): Promise<User> {
    return this.mapper.toEntity(await this.repository.getCurrentUser());
  }

  async findUserPage(query: UserQuery, abortSignal?: AbortSignal): Promise<UserPage> {
    const { users, total } = await this.repository.findUserPage(query, abortSignal);
    return { users: users.map((dto) => this.mapper.toEntity(dto)), total };
  }

  async createUser(newUser: CreateUser): Promise<User> {
    const dto = this.createUserMapper.toDTO(newUser);
    return this.mapper.toEntity(await this.repository.createUser(dto));
  }

  async findUserById(id: string, abortSignal?: AbortSignal): Promise<User> {
    return this.mapper.toEntity(await this.repository.findUserById(id, abortSignal));
  }

  async updateUser(id: string, changes: UserChanges): Promise<User> {
    return this.mapper.toEntity(await this.repository.updateUser(id, changes));
  }

  changePassword(passwordChange: PasswordChange): Promise<void> {
    return this.repository.changePassword(this.passwordChangeMapper.toDTO(passwordChange));
  }
}
