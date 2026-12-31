import { Component, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form, FormField } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConfirmButton } from '#app/components/confirm-button/confirm-button';
import { SelectInput } from '#app/components/forms/select-input/select-input';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { TYPE_LABELS } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { readPageFromUrl } from '#app/pages/catalog/catalog-filters';
import { toItemSlug } from '#app/routes/item-slug';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindAllItemsUseCase } from '#contexts/items/application/usecases/find-all-items.usecase';
import { HideItemUseCase } from '#contexts/items/application/usecases/hide-item.usecase';
import { RestoreItemUseCase } from '#contexts/items/application/usecases/restore-item.usecase';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { ApiError } from '#contexts/shared/domain/errors/api.error';
import {
  ITEMS_PER_PAGE,
  ItemListFilters,
  readListFilters,
  SHOW_OPTIONS,
  toListParams,
  toListQuery,
} from './item-list-filters';

@Component({
  imports: [ConfirmButton, FormField, RouterLink, SelectInput, Skeleton, TextInput],
  selector: 'app-manage-items',
  styleUrl: './manage-items.css',
  templateUrl: './manage-items.html',
})
export class ManageItems {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly findAllItemsUseCase = inject(FindAllItemsUseCase);
  private readonly hideItemUseCase = inject(HideItemUseCase);
  private readonly restoreItemUseCase = inject(RestoreItemUseCase);
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  // Items with a request in progress, so only their buttons are blocked
  protected readonly busyIds = signal<ReadonlySet<string>>(new Set());

  protected readonly showOptions = SHOW_OPTIONS;
  protected readonly typeLabels = TYPE_LABELS;
  protected readonly toItemSlug = toItemSlug;

  // What is being shown lives in the URL, so reloading and going back keep it
  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });
  private readonly urlFilters = computed(() => readListFilters(this.queryParams()));
  protected readonly page = computed(() => readPageFromUrl(this.queryParams()));

  // The form can change it, and it starts again from the URL when the URL changes
  private readonly filtersModel = linkedSignal<ItemListFilters>(() => this.urlFilters());
  protected readonly filtersForm = form(this.filtersModel);

  // The API filters and cuts the pages
  protected readonly itemsRequest = resource({
    params: () => toListQuery(this.urlFilters(), this.page()),
    loader: ({ params: query, abortSignal }) =>
      this.findAllItemsUseCase.execute({ query, abortSignal }),
  });

  protected readonly itemPage = computed(() =>
    this.itemsRequest.hasValue() ? this.itemsRequest.value() : undefined,
  );

  protected readonly totalPages = computed(() =>
    Math.ceil((this.itemPage()?.total ?? 0) / ITEMS_PER_PAGE),
  );

  protected search(event: Event): void {
    event.preventDefault();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toListParams(this.filtersModel(), 1),
    });
  }

  protected goToPage(page: number): void {
    // The filters on screen, not the ones typed and not searched yet
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toListParams(this.urlFilters(), page),
    });
  }

  protected hide(item: Item): void {
    this.runChange(item.id, () => this.hideItemUseCase.execute(item.id), 'Item hidden');
  }

  protected restore(item: Item): void {
    this.runChange(item.id, () => this.restoreItemUseCase.execute(item.id), 'Item restored');
  }

  private async runChange(
    id: string,
    change: () => Promise<unknown>,
    message: string,
  ): Promise<void> {
    // Set before any await, so a second call finds it already there
    if (this.busyIds().has(id)) return;
    this.busyIds.update((ids) => new Set(ids).add(id));

    try {
      await change();
      this.catalogCache.clear();
      this.toastService.showSuccess(message);
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
    } finally {
      // It may no longer match the filter, or our list was old
      this.itemsRequest.reload();
      this.busyIds.update((ids) => new Set([...ids].filter((other) => other !== id)));
    }
  }
}
