import { Location } from '@angular/common';
import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmButton } from '#app/components/confirm-button/confirm-button';
import { TYPE_LABELS } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { getItemId } from '#app/routes/item-slug';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindItemUseCase } from '#contexts/items/application/usecases/find-item.usecase';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { BorrowItemUseCase } from '#contexts/loans/application/usecases/borrow-item.usecase';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

@Component({
  imports: [ConfirmButton, RouterLink, Skeleton],
  selector: 'app-item-detail',
  styleUrl: './item-detail.css',
  templateUrl: './item-detail.html',
})
export class ItemDetail {
  // Filled from the :slug of the URL
  readonly slug = input.required<string>();
  private readonly id = computed(() => getItemId(this.slug()));

  private readonly findItemUseCase = inject(FindItemUseCase);
  private readonly location = inject(Location);
  private readonly borrowItemUseCase = inject(BorrowItemUseCase);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);
  protected readonly typeLabels = TYPE_LABELS;

  protected readonly itemRequest = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => this.findItemUseCase.execute({ id, abortSignal }),
  });

  protected readonly borrowing = signal(false);

  // The catalog card sends its item with the link. A typed URL has none
  private readonly savedItem = computed(() => {
    const state = this.location.getState() as { item?: Item } | null;
    return state?.item?.id === this.id() ? state.item : undefined;
  });

  // The saved item only fills the wait, the answer of the API replaces it
  protected readonly shownItem = computed(() => {
    if (this.itemRequest.hasValue()) return this.itemRequest.value();
    return this.itemRequest.isLoading() ? this.savedItem() : undefined;
  });

  // A malformed id gets 400, a missing item 404
  protected readonly notFound = computed(() => {
    const error = this.itemRequest.error();
    return error instanceof ApiError && (error.status === 400 || error.status === 404);
  });

  protected async borrow(): Promise<void> {
    // Set before any await, so a second call finds it already true
    if (this.borrowing() || !this.itemRequest.hasValue()) return;
    this.borrowing.set(true);

    try {
      // The full id of the loaded item, the URL also has words
      await this.borrowItemUseCase.execute(this.itemRequest.value().id);
      // One copy less, without asking again
      this.itemRequest.value.update(
        (item) => item && { ...item, availableCopies: item.availableCopies - 1 },
      );
      this.toastService.showSuccess('Item borrowed');
    } catch {
      // The toast is already on screen. Our data may be old, so ask again
      this.itemRequest.reload();
    } finally {
      this.borrowing.set(false);
    }
  }
}
