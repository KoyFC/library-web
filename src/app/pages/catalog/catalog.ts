import {
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  resource,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounce, form, FormField } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SelectInput, SelectOption } from '#app/components/forms/select-input/select-input';
import { TextInput } from '#app/components/forms/text-input/text-input';
import { ItemCard } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { SessionService } from '#app/services/session/session.service';
import { FindCatalogItemsUseCase } from '#contexts/items/application/usecases/find-catalog-items.usecase';
import { Item } from '#contexts/items/domain/entities/item.entity';
import {
  CatalogFiltersForm,
  EMPTY_FILTERS,
  haveSameFilters,
  matchesFilters,
  readFiltersFromUrl,
  sortItems,
  toUrlParams,
} from './catalog-filters';

@Component({
  imports: [FormField, ItemCard, RouterLink, SelectInput, Skeleton, TextInput],
  selector: 'app-catalog',
  styleUrl: './catalog.css',
  templateUrl: './catalog.html',
  host: { '(document:visibilitychange)': 'reloadWhenVisible()' },
})
export class Catalog {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly findCatalogItemsUseCase = inject(FindCatalogItemsUseCase);
  protected readonly session = inject(SessionService);

  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });
  private readonly urlFilters = computed(() => readFiltersFromUrl(this.queryParams()));

  // The form can change it, and it starts again from the URL when the URL changes
  private readonly filtersModel = linkedSignal(() => this.urlFilters());
  protected readonly filtersForm = form(this.filtersModel, (path) => {
    // Waits until you stop typing, so there is not one request per letter
    debounce(path.search, 300);
  });

  // The whole list, the filters are applied here in the browser
  private readonly catalogRequest = resource({
    loader: ({ abortSignal }) => this.findCatalogItemsUseCase.execute({ abortSignal }),
  });
  protected readonly loading = this.catalogRequest.isLoading;

  // Keeps the last list while reloading, and also if a reload fails
  protected readonly loadedItems = linkedSignal<Item[] | undefined, Item[] | undefined>({
    source: () => (this.catalogRequest.hasValue() ? this.catalogRequest.value() : undefined),
    computation: (items, previous) => items ?? previous?.value,
  });

  protected readonly visibleItems = computed(() => {
    const filters = this.urlFilters();
    const matchingItems = (this.loadedItems() ?? []).filter((item) =>
      matchesFilters(item, filters),
    );
    return sortItems(matchingItems, filters.sort, filters.order);
  });

  protected readonly typeOptions: readonly SelectOption[] = [
    { value: '', label: 'All types' },
    { value: 'book', label: 'Books' },
    { value: 'game', label: 'Videogames' },
  ];
  protected readonly sortOptions: readonly SelectOption[] = [
    { value: '', label: 'Title' },
    { value: 'creator', label: 'Author' },
    { value: 'available', label: 'Available copies' },
    { value: 'added', label: 'Date added' },
  ];
  protected readonly orderOptions: readonly SelectOption[] = [
    { value: '', label: 'Ascending' },
    { value: 'desc', label: 'Descending' },
  ];
  protected readonly skeletonCards = [1, 2, 3, 4];

  constructor() {
    effect(() => {
      const filters = this.filtersModel();
      // untracked, so only a change in the form runs this again
      untracked(() => this.saveFiltersInUrl(filters));
    });
  }

  protected reload(): void {
    this.catalogRequest.reload();
  }

  // Availability may have changed while the tab was in the background
  protected reloadWhenVisible(): void {
    if (document.visibilityState === 'visible' && this.session.isAuthenticated()) this.reload();
  }

  protected clearFilters(): void {
    // Clearing the filters keeps the chosen order
    const { sort, order } = this.urlFilters();
    this.filtersForm().reset({ ...EMPTY_FILTERS, sort, order });
  }

  private saveFiltersInUrl(filters: CatalogFiltersForm): void {
    // The change came from the URL, so there is nothing to save
    if (haveSameFilters(filters, this.urlFilters())) return;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toUrlParams(filters),
      // Changing filters does not fill the browser history
      replaceUrl: true,
    });
  }
}
