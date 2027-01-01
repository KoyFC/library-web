import { inject, Service } from '@angular/core';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';
import { User } from '#contexts/users/domain/entities/user.entity';
import { UserChanges } from '#contexts/users/domain/entities/user-changes.entity';

export type UpdateUserInput = {
  id: string;
  changes: UserChanges;
};

@Service()
export class UpdateUserUseCase extends UseCase<UpdateUserInput, User> {
  private readonly userService = inject(UserService);

  override execute({ id, changes }: UpdateUserInput): Promise<User> {
    return this.userService.updateUser(id, changes);
  }
}
