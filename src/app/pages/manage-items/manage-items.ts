import { Component, computed, inject, linkedSignal, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form, FormField } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SelectInput } from '#app/components/forms/select-input/select-input';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { TYPE_LABELS } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { readPageFromUrl } from '#app/pages/catalog/catalog-filters';
import { toItemSlug } from '#app/routes/item-slug';
import { SessionService } from '#app/services/session/session.service';
import { FindAllItemsUseCase } from '#contexts/items/application/usecases/find-all-items.usecase';
import {
  ITEMS_PER_PAGE,
  ItemListFilters,
  readListFilters,
  SHOW_OPTIONS,
  toListParams,
  toListQuery,
} from './item-list-filters';

@Component({
  imports: [FormField, RouterLink, SelectInput, Skeleton, TextInput],
  selector: 'app-manage-items',
  styleUrl: './manage-items.css',
  templateUrl: './manage-items.html',
})
export class ManageItems {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly findAllItemsUseCase = inject(FindAllItemsUseCase);
  protected readonly session = inject(SessionService);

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
}
