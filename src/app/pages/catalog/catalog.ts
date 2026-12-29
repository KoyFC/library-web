import {
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  resource,
  signal,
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
  isNarrowerThan,
  matchesFilters,
  PAGE_SIZE,
  readFiltersFromUrl,
  toItemQuery,
  toUrlParams,
} from './catalog-filters';

// What is on screen, and the filters it was loaded with
type LoadedCatalog = {
  filters: CatalogFiltersForm;
  items: Item[];
};

const MAX_SAVED_CATALOGS = 10;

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

  // Last answers, newest first, to preview searches already seen
  private readonly savedCatalogs = signal<LoadedCatalog[]>([]);

  // New filters cancel the current request and start another one
  private readonly catalogRequest = resource({
    params: () => this.urlFilters(),
    loader: async ({ params: filters, abortSignal }): Promise<LoadedCatalog> => {
      const query = toItemQuery(filters);
      const items = await this.findCatalogItemsUseCase.execute({ query, abortSignal });
      const catalog = { filters, items };
      this.saveCatalog(catalog);
      return catalog;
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

  // What the controls say right now, without waiting for the search delay
  private readonly typedFilters = computed<CatalogFiltersForm>(() => ({
    ...this.filtersModel(),
    search: this.filtersForm.search().controlValue(),
  }));

  // The list on screen is not yet the result of what the controls say
  protected readonly pending = computed(() => {
    const catalog = this.shownCatalog();
    return !!catalog && !haveSameFilters(catalog.filters, this.typedFilters());
  });

  // A saved answer with every result of what the controls say
  private readonly knownCatalog = computed(() => {
    const typed = this.typedFilters();
    const saved = this.savedCatalogs();
    return (
      saved.find(({ filters }) => haveSameFilters(filters, typed)) ??
      // A wider one also works, but only if it has the same order
      saved.find(
        ({ filters }) =>
          filters.sort === typed.sort &&
          filters.order === typed.order &&
          isNarrowerThan(typed, filters),
      )
    );
  });

  // While waiting for the API, the best list we have is filtered here
  protected readonly visibleItems = computed(() => {
    const shownItems = this.shownCatalog()?.items ?? [];
    if (!this.pending()) return shownItems;
    const items = this.knownCatalog()?.items ?? shownItems;
    return items.filter((item) => matchesFilters(item, this.typedFilters()));
  });

  // Wider filters can bring items that are not on screen
  protected readonly mayHaveMore = computed(() => {
    if (!this.pending() || this.knownCatalog()) return false;
    return !isNarrowerThan(this.typedFilters(), this.shownCatalog()!.filters);
  });

  // A new order can not be previewed, so the list is dimmed
  protected readonly reordering = computed(() => {
    const catalog = this.shownCatalog();
    const { sort, order } = this.typedFilters();
    if (!catalog || this.knownCatalog()) return false;
    return catalog.filters.sort !== sort || catalog.filters.order !== order;
  });

  // Skeletons for the rest of the page
  protected readonly missingCards = computed(() =>
    this.mayHaveMore() ? placeholders(PAGE_SIZE - this.visibleItems().length) : [],
  );

  protected readonly filtered = computed(() => hasActiveFilters(this.typedFilters()));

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
  protected readonly skeletonCards = placeholders(PAGE_SIZE);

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
    if (document.visibilityState !== 'visible' || !this.session.isAuthenticated()) return;
    // The other saved answers are old too
    this.savedCatalogs.set([]);
    this.reload();
  }

  protected clearFilters(): void {
    // Clearing the filters keeps the chosen order
    const { sort, order } = this.urlFilters();
    this.filtersForm().reset({ ...EMPTY_FILTERS, sort, order });
  }

  private saveCatalog(catalog: LoadedCatalog): void {
    this.savedCatalogs.update((saved) => {
      const others = saved.filter((other) => !haveSameFilters(other.filters, catalog.filters));
      return [catalog, ...others].slice(0, MAX_SAVED_CATALOGS);
    });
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

// One number per card, none when the count is zero or less
function placeholders(count: number): number[] {
  return Array.from({ length: Math.max(count, 0) }, (_, index) => index);
}
