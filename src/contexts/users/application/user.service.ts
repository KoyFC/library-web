import { inject, Service } from '@angular/core';
import { User } from '#contexts/users/domain/entities/user.entity';
import { UserPage } from '#contexts/users/domain/entities/user-page.entity';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';
import { PublicUserMapper } from '#contexts/users/domain/mappers/public-user.mapper';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';

@Service()
export class UserService {
  private readonly repository = inject(UserRepository);
  private readonly mapper = new PublicUserMapper();

  async getCurrentUser(): Promise<User> {
    return this.mapper.toEntity(await this.repository.getCurrentUser());
  }

  async findUserPage(query: UserQuery, abortSignal?: AbortSignal): Promise<UserPage> {
    const { users, total } = await this.repository.findUserPage(query, abortSignal);
    return { users: users.map((dto) => this.mapper.toEntity(dto)), total };
  }
}
