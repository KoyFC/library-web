import { DatePipe, Location } from '@angular/common';
import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConfirmButton } from '#app/components/shared/confirm-button/confirm-button';
import { TYPE_LABELS } from '#app/components/items/item-card/item-card';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { getItemId } from '#app/routes/item-slug';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindItemUseCase } from '#contexts/items/application/usecases/find-item.usecase';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { FindMyLoansUseCase } from '#contexts/loans/application/usecases/find-my-loans.usecase';
import { ReserveItemUseCase } from '#contexts/loans/application/usecases/reserve-item.usecase';
import { isOpenLoan } from '#contexts/loans/domain/entities/loan.entity';
import { ApiError } from '#contexts/shared/domain/errors/api.error';
import { getBorrowBlockReason } from './borrow-block-reason';

// How long an item from the catalog is good enough to not ask again
const FRESH_ITEM_MS = 30_000;

@Component({
  imports: [ConfirmButton, DatePipe, RouterLink, Skeleton],
  selector: 'app-item-detail',
  styleUrl: './item-detail.css',
  templateUrl: './item-detail.html',
  host: { '(document:visibilitychange)': 'reloadWhenVisible()' },
})
export class ItemDetail {
  // Filled from the :slug of the URL
  readonly slug = input.required<string>();
  protected readonly router = inject(Router);
  private readonly id = computed(() => getItemId(this.slug()));

  private readonly findItemUseCase = inject(FindItemUseCase);
  private readonly location = inject(Location);
  private readonly reserveItemUseCase = inject(ReserveItemUseCase);
  private readonly findMyLoansUseCase = inject(FindMyLoansUseCase);
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);
  protected readonly typeLabels = TYPE_LABELS;

  // Only the first load can skip the API, a reload always asks
  private canUseSavedItem = true;

  protected readonly itemRequest = resource({
    params: () => this.id(),
    loader: async ({ params: id, abortSignal }) => {
      const saved = this.canUseSavedItem ? this.savedItem() : undefined;
      this.canUseSavedItem = false;
      if (saved && Date.now() - new Date(saved.fetchedAt).getTime() < FRESH_ITEM_MS) return saved;
      return this.findItemUseCase.execute({ id, abortSignal });
    },
  });

  // Always asked, the button depends on it
  protected readonly loansRequest = resource({
    loader: ({ abortSignal }) => this.findMyLoansUseCase.execute(abortSignal),
  });

  // If they can not be loaded, the API still checks the rules
  private readonly myLoans = computed(() =>
    this.loansRequest.hasValue() ? this.loansRequest.value() : [],
  );

  protected readonly reserving = signal(false);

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

  // Waits for the item and the loans, so the reason does not change on screen
  protected readonly blockReason = computed(() => {
    if (!this.itemRequest.hasValue()) return undefined;
    // Only the first load, so a reload does not hide the reason for a moment
    if (this.loansRequest.isLoading() && !this.loansRequest.hasValue()) return undefined;
    return getBorrowBlockReason(this.itemRequest.value(), this.myLoans());
  });

  // Your reservation or loan of this item, if you have it now
  protected readonly currentLoan = computed(() =>
    this.myLoans().find((loan) => isOpenLoan(loan) && loan.itemId === this.id()),
  );

  // A malformed id gets 400, a missing item 404
  protected readonly notFound = computed(() => {
    const error = this.itemRequest.error();
    return error instanceof ApiError && (error.status === 400 || error.status === 404);
  });

  // Copies and loans may have changed while the tab was in the background
  protected reloadWhenVisible(): void {
    if (document.visibilityState !== 'visible' || !this.session.isAuthenticated()) return;
    // A reload during a reservation could count the new one twice
    if (this.reserving()) return;
    this.itemRequest.reload();
    this.loansRequest.reload();
  }

  protected async reserve(): Promise<void> {
    // Set before any await, so a second call finds it already true
    if (this.reserving() || !this.itemRequest.hasValue()) return;
    this.reserving.set(true);

    try {
      // The full id of the loaded item, the URL also has words
      const loan = await this.reserveItemUseCase.execute(this.itemRequest.value().id);
      this.loansRequest.value.set([loan, ...this.myLoans()]);
      // One copy less, without asking again
      this.itemRequest.value.update(
        (item) => item && { ...item, availableCopies: item.availableCopies - 1 },
      );
      // The saved copies are old now, here and in the catalog
      this.catalogCache.clear();
      this.forgetSavedItem();
      this.toastService.showSuccess('Item reserved');
    } catch {
      // The toast is already on screen. Our data may be old, so ask again
      this.itemRequest.reload();
      this.loansRequest.reload();
    } finally {
      this.reserving.set(false);
    }
  }

  // The item kept in the history would be shown again when coming back
  protected forgetSavedItem(): void {
    const state = this.location.getState() as object;
    this.location.replaceState(this.location.path(), '', { ...state, item: undefined });
  }
}
