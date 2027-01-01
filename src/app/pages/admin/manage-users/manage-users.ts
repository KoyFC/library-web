import { DatePipe } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { SelectInput } from '#app/components/forms/select-input/select-input';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { SessionService } from '#app/services/session/session.service';
import { FindAllUsersUseCase } from '#contexts/users/application/usecases/find-all-users.usecase';
import { UserRole } from '#contexts/users/domain/entities/user.entity';
import { UserQuery } from '#contexts/users/domain/entities/user-query.entity';

const USERS_PER_PAGE = 24;

const ROLE_OPTIONS = [
  { value: 'all', label: 'Everyone' },
  { value: 'member', label: 'Members' },
  { value: 'admin', label: 'Admins' }
];

const ROLE_LABELS: Record<UserRole, string> = { member: 'Member', admin: 'Admin' };

type UserListFilters = { search: string; role: string };

@Component({
  imports: [DatePipe, FormField, SelectInput, Skeleton, TextInput],
  selector: 'app-manage-users',
  styleUrl: './manage-users.css',
  templateUrl: './manage-users.html'
})
export class ManageUsers {
  private readonly findAllUsersUseCase = inject(FindAllUsersUseCase);
  protected readonly session = inject(SessionService);
  protected readonly roleOptions = ROLE_OPTIONS;
  protected readonly roleLabels = ROLE_LABELS;

  // What is written in the form, not searched yet
  private readonly filtersModel = signal<UserListFilters>({ search: '', role: 'all' });
  protected readonly filtersForm = form(this.filtersModel);

  // What is on screen. Not in the URL: names and emails would stay in the browser history
  private readonly shownFilters = signal<UserListFilters>({ search: '', role: 'all' });
  protected readonly page = signal(1);

  // The API filters and cuts the pages
  protected readonly usersRequest = resource({
    params: () => toUserQuery(this.shownFilters(), this.page()),
    loader: ({ params: query, abortSignal }) =>
      this.findAllUsersUseCase.execute({ query, abortSignal })
  });

  protected readonly userPage = computed(() =>
    this.usersRequest.hasValue() ? this.usersRequest.value() : undefined
  );

  protected readonly totalPages = computed(() =>
    Math.ceil((this.userPage()?.total ?? 0) / USERS_PER_PAGE)
  );

  protected search(event: Event): void {
    event.preventDefault();
    this.shownFilters.set({ ...this.filtersModel() });
    this.page.set(1);
  }
}

function toUserQuery({ search, role }: UserListFilters, page: number): UserQuery {
  return {
    search: search.trim() || undefined,
    role: role === 'member' || role === 'admin' ? role : undefined,
    limit: USERS_PER_PAGE,
    offset: (page - 1) * USERS_PER_PAGE
  };
}
