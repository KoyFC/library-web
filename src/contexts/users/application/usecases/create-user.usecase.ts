import { inject, Service } from '@angular/core';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';
import { User } from '#contexts/users/domain/entities/user.entity';

@Service()
export class CreateUserUseCase extends UseCase<CreateUser, User> {
  private readonly userService = inject(UserService);

  override execute(newUser: CreateUser): Promise<User> {
    return this.userService.createUser(newUser);
  }
}
