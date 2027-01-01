import { inject, Service } from '@angular/core';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';
import { User } from '#contexts/users/domain/entities/user.entity';

export type FindUserInput = {
  id: string;
  abortSignal: AbortSignal;
};

@Service()
export class FindUserUseCase extends UseCase<FindUserInput, User> {
  private readonly userService = inject(UserService);

  override execute({ id, abortSignal }: FindUserInput): Promise<User> {
    return this.userService.findUserById(id, abortSignal);
  }
}
