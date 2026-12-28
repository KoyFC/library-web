import { inject, Service } from '@angular/core';
import { User } from '#contexts/users/domain/entities/user.entity';
import { PublicUserMapper } from '#contexts/users/domain/mappers/public-user.mapper';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';

@Service()
export class UserService {
  private readonly repository = inject(UserRepository);
  private readonly mapper = new PublicUserMapper();

  async getCurrentUser(): Promise<User> {
    return this.mapper.toEntity(await this.repository.getCurrentUser());
  }
}
