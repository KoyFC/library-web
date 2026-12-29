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
  hasActiveFilters,
  haveSameFilters,
  readFiltersFromUrl,
  toItemQuery,
  toUrlParams,
} from './catalog-filters';

// What is on screen, and the filters it was loaded with
type LoadedCatalog = {
  filters: CatalogFiltersForm;
  items: Item[];
};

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
  // Same filters keep the same object, so nothing is loaded twice
  private readonly urlFilters = computed(() => readFiltersFromUrl(this.queryParams()), {
    equal: haveSameFilters,
  });

  // The form can change it, and it starts again from the URL when the URL changes
  private readonly filtersModel = linkedSignal(() => this.urlFilters());
  protected readonly filtersForm = form(this.filtersModel, (path) => {
    // Waits until you stop typing, so there is not one request per letter
    debounce(path.search, 300);
  });

  // New filters cancel the current request and start another one
  private readonly catalogRequest = resource({
    params: () => this.urlFilters(),
    loader: async ({ params: filters, abortSignal }): Promise<LoadedCatalog> => {
      const query = toItemQuery(filters);
      const items = await this.findCatalogItemsUseCase.execute({ query, abortSignal });
      return { filters, items };
    },
  });
  protected readonly loading = this.catalogRequest.isLoading;

  // Keeps the last list while loading, and also if reloading that same list fails
  protected readonly shownCatalog = linkedSignal<
    { filters: CatalogFiltersForm; loaded?: LoadedCatalog; failed: boolean },
    LoadedCatalog | undefined
  >({
    source: () => ({
      filters: this.urlFilters(),
      loaded: this.catalogRequest.hasValue() ? this.catalogRequest.value() : undefined,
      failed: this.catalogRequest.status() === 'error',
    }),
    computation: ({ filters, loaded, failed }, previous) => {
      if (loaded) return loaded;
      const lastCatalog = previous?.value;
      // An old list under new filters would look like their result
      if (failed && lastCatalog?.filters !== filters) return undefined;
      return lastCatalog;
    },
  });

  // The list on screen belongs to the previous filters
  protected readonly updating = computed(
    () => this.loading() && this.shownCatalog()?.filters !== this.urlFilters(),
  );
  protected readonly filtered = computed(() => {
    const catalog = this.shownCatalog();
    return !!catalog && hasActiveFilters(catalog.filters);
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
