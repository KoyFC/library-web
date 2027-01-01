import { inject, Service } from '@angular/core';
import { UseCase } from '#contexts/shared/application/usecase';
import { UserService } from '#contexts/users/application/user.service';
import { UserPage } from '#contexts/users/domain/entities/user-page.entity';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';

export type FindAllUsersInput = {
  query: UserQuery;
  abortSignal: AbortSignal;
};

@Service()
export class FindAllUsersUseCase extends UseCase<FindAllUsersInput, UserPage> {
  private readonly userService = inject(UserService);

  override execute({ query, abortSignal }: FindAllUsersInput): Promise<UserPage> {
    return this.userService.findUserPage(query, abortSignal);
  }
}
