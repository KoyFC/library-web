import { Component, computed, inject, input, linkedSignal, resource, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  maxLength,
  pattern,
  required,
  submit
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { RoleForm } from '#app/components/users/role-form/role-form';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { ApiError } from '#contexts/shared/domain/errors/api.error';
import { FindUserUseCase } from '#contexts/users/application/usecases/find-user.usecase';
import { LoadCurrentUserUseCase } from '#contexts/users/application/usecases/load-current-user.usecase';
import { UpdateUserUseCase } from '#contexts/users/application/usecases/update-user.usecase';
import { User } from '#contexts/users/domain/entities/user.entity';
import { UserChanges } from '#contexts/users/domain/entities/user-changes.entity';

@Component({
  imports: [FormField, RoleForm, RouterLink, Skeleton, TextInput],
  selector: 'app-edit-user',
  templateUrl: './edit-user.html'
})
export class EditUser {
  // Filled from the :id of the URL
  readonly id = input.required<string>();

  private readonly router = inject(Router);
  private readonly findUserUseCase = inject(FindUserUseCase);
  private readonly updateUserUseCase = inject(UpdateUserUseCase);
  private readonly loadCurrentUserUseCase = inject(LoadCurrentUserUseCase);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  protected readonly userRequest = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => this.findUserUseCase.execute({ id, abortSignal })
  });

  private readonly loadedUser = computed(() =>
    this.userRequest.hasValue() ? this.userRequest.value() : undefined
  );

  // What the fields show. It starts with the data of the user
  private readonly formValues = linkedSignal(() => ({
    name: this.loadedUser()?.name ?? '',
    email: this.loadedUser()?.email ?? ''
  }));

  // Kept apart from the loaded user, so changing it does not erase what is being typed
  protected readonly role = linkedSignal(() => this.loadedUser()?.role ?? 'member');
  protected readonly isOwnAccount = computed(
    () => this.loadedUser()?.id === this.session.user()?.id
  );
  protected readonly roleFormOpen = signal(false);
  protected readonly changingRole = signal(false);

  // Same limits as the API
  protected readonly userForm = form(this.formValues, (schema) => {
    required(schema.name, { message: 'Name is required' });
    pattern(schema.name, /\S/, { message: 'Name is required' });
    maxLength(schema.name, 100, { message: 'Name is too long' });
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
  });

  protected readonly hasChanges = computed(() => {
    const user = this.loadedUser();
    return !!user && Object.keys(this.getChanges(user)).length > 0;
  });

  // A malformed id gets 400, a missing user 404
  protected readonly notFound = computed(() => {
    const error = this.userRequest.error();
    return error instanceof ApiError && (error.status === 400 || error.status === 404);
  });

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    // Never two changes at once
    if (this.changingRole()) return;
    // While this runs, submit() ignores another one
    submit(this.userForm, async () => this.saveUser());
  }

  protected async changeRole(): Promise<void> {
    const user = this.loadedUser();
    if (!user || this.changingRole() || this.userForm().submitting()) return;

    // Set before any await, so a second call finds it already there
    this.changingRole.set(true);
    try {
      const role = this.role() === 'admin' ? 'member' : 'admin';
      const updated = await this.updateUserUseCase.execute({ id: user.id, changes: { role } });
      this.role.set(updated.role);
      this.roleFormOpen.set(false);
      this.toastService.showSuccess('Role changed');
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
    } finally {
      this.changingRole.set(false);
    }
  }

  // Only what changed, so an old page does not undo what another admin did
  private getChanges(user: User): UserChanges {
    const name = this.formValues().name.trim();
    const email = this.formValues().email.trim();

    const changes: UserChanges = {};
    if (name !== user.name) changes.name = name;
    if (email !== user.email) changes.email = email;
    return changes;
  }

  private async saveUser(): Promise<void> {
    const user = this.loadedUser();
    // The API rejects an update with nothing in it
    if (!user || !this.hasChanges()) return;

    try {
      await this.updateUserUseCase.execute({ id: user.id, changes: this.getChanges(user) });
      // Your own name is also in the menu
      if (this.isOwnAccount()) await this.loadCurrentUserUseCase.execute();
      this.toastService.showSuccess('Changes saved');
      // Awaited, so the button stays blocked until the page changes
      await this.router.navigate(['/admin/users'], { replaceUrl: true });
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
    }
  }
}
