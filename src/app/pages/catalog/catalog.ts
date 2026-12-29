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
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import {
  CatalogFiltersForm,
  EMPTY_FILTERS,
  getPageSize,
  hasActiveFilters,
  haveSameFilters,
  isNarrowerThan,
  matchesFilters,
  readFiltersFromUrl,
  readPageFromUrl,
  toItemQuery,
  toUrlParams,
} from './catalog-filters';

// What the API is asked for
type CatalogQuery = {
  filters: CatalogFiltersForm;
  page: number;
};

// An answer, and what was asked to get it
type LoadedCatalog = ItemPage & { query: CatalogQuery };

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

  private readonly urlPage = computed(() => readPageFromUrl(this.queryParams()));
  private readonly urlQuery = computed<CatalogQuery>(() => ({
    filters: this.urlFilters(),
    page: this.urlPage(),
  }));

  // The form can change it, and it starts again from the URL when the URL changes
  private readonly filtersModel = linkedSignal(() => this.urlFilters());
  protected readonly filtersForm = form(this.filtersModel, (path) => {
    // Waits until you stop typing, so there is not one request per letter
    debounce(path.search, 300);
  });

  // Last answers, newest first, to preview searches already seen
  private readonly savedCatalogs = signal<LoadedCatalog[]>([]);

  // A new query cancels the current request and starts another one
  private readonly catalogRequest = resource({
    params: () => this.urlQuery(),
    loader: async ({ params: query, abortSignal }): Promise<LoadedCatalog> => {
      const itemPage = await this.findCatalogItemsUseCase.execute({
        query: toItemQuery(query.filters, query.page),
        abortSignal,
      });
      const catalog = { query, ...itemPage };
      this.saveCatalog(catalog);
      return catalog;
    },
  });
  protected readonly loading = this.catalogRequest.isLoading;

  // Keeps the last page while loading, and also if reloading that same page fails
  protected readonly shownCatalog = linkedSignal<
    { query: CatalogQuery; loaded?: LoadedCatalog; failed: boolean },
    LoadedCatalog | undefined
  >({
    source: () => ({
      query: this.urlQuery(),
      loaded: this.catalogRequest.hasValue() ? this.catalogRequest.value() : undefined,
      failed: this.catalogRequest.status() === 'error',
    }),
    computation: ({ query, loaded, failed }, previous) => {
      if (loaded) return loaded;
      const lastCatalog = previous?.value;
      // An old page under a new query would look like its result
      if (failed && !(lastCatalog && haveSameQuery(lastCatalog.query, query))) return undefined;
      return lastCatalog;
    },
  });

  // What the controls say right now, without waiting for the search delay
  private readonly typedFilters = computed<CatalogFiltersForm>(() => ({
    ...this.filtersModel(),
    search: this.filtersForm.search().controlValue(),
  }));

  // New filters are not in the URL yet
  protected readonly typing = computed(
    () => !haveSameFilters(this.typedFilters(), this.urlFilters()),
  );

  // What is going to be on screen. New filters start on the first page
  protected readonly targetQuery = computed<CatalogQuery>(() => ({
    filters: this.typedFilters(),
    page: this.typing() ? 1 : this.urlPage(),
  }));

  // The page on screen is not yet the one the controls ask for
  protected readonly pending = computed(() => {
    const catalog = this.shownCatalog();
    return !!catalog && !haveSameQuery(catalog.query, this.targetQuery());
  });

  // What the saved answers already tell about the target page
  private readonly knownPage = computed<ItemPage | undefined>(() => {
    const shown = this.shownCatalog();
    if (!shown) return undefined;

    const target = this.targetQuery();
    const answers = [...this.savedCatalogs(), shown];
    const exact = answers.find(({ query }) => haveSameQuery(query, target));
    if (exact) return exact;

    // One page with every result of wider filters, in the same order, can be filtered here
    const wider = answers.find(
      ({ query, items, total }) =>
        query.page === 1 &&
        total <= items.length &&
        query.filters.sort === target.filters.sort &&
        query.filters.order === target.filters.order &&
        isNarrowerThan(target.filters, query.filters),
    );
    if (!wider) return undefined;

    const matches = wider.items.filter((item) => matchesFilters(item, target.filters));
    const pageSize = getPageSize(target.filters);
    const first = (target.page - 1) * pageSize;
    return { items: matches.slice(first, first + pageSize), total: matches.length };
  });

  // The same items in another order or page
  private readonly sameResults = computed(() => {
    const catalog = this.shownCatalog();
    const typed = this.typedFilters();
    return (
      !!catalog &&
      isNarrowerThan(typed, catalog.query.filters) &&
      isNarrowerThan(catalog.query.filters, typed)
    );
  });

  private readonly pageSize = computed(() => getPageSize(this.typedFilters()));

  // A bigger page of the same results, so there are empty places to fill
  private readonly growing = computed(() => {
    const catalog = this.shownCatalog();
    if (!catalog || !this.sameResults()) return false;
    const { sort, order } = this.typedFilters();
    return (
      catalog.query.page === 1 &&
      catalog.query.filters.sort === sort &&
      catalog.query.filters.order === order &&
      catalog.total > catalog.items.length &&
      this.pageSize() > catalog.items.length
    );
  });

  // While waiting for the API, the best we have
  protected readonly visibleItems = computed(() => {
    const shownItems = this.shownCatalog()?.items ?? [];
    if (!this.pending()) return shownItems;
    const knownPage = this.knownPage();
    if (knownPage) return knownPage.items;
    // Another order or page can not be previewed
    if (this.sameResults()) return shownItems;
    return shownItems.filter((item) => matchesFilters(item, this.typedFilters()));
  });

  // Items that are not on screen can still arrive
  protected readonly mayHaveMore = computed(() => {
    if (!this.pending() || this.knownPage()) return false;
    return !this.sameResults() || this.growing() || this.visibleItems().length === 0;
  });

  // Another order or page is loading, so the list is dimmed
  protected readonly dimmed = computed(() => {
    const catalog = this.shownCatalog();
    if (!this.pending() || this.knownPage() || this.growing()) return false;
    const { sort, order } = this.typedFilters();
    return (
      this.sameResults() ||
      catalog!.query.filters.sort !== sort ||
      catalog!.query.filters.order !== order
    );
  });

  // Whether the number of results is known before the API answers
  protected readonly totalKnown = computed(
    () => !this.pending() || !!this.knownPage() || this.sameResults(),
  );

  // The most results that can still match, when the answer is not here yet
  private readonly maxTotal = computed(() => {
    const catalog = this.shownCatalog()!;
    if (this.sameResults()) return catalog.total;
    if (!isNarrowerThan(this.typedFilters(), catalog.query.filters)) return Infinity;
    // Items on screen that stopped matching are not coming back
    return catalog.total - (catalog.items.length - this.visibleItems().length);
  });

  // Skeletons for the empty places that can still be filled
  protected readonly missingCards = computed(() => {
    if (!this.mayHaveMore()) return [];
    const first = (this.targetQuery().page - 1) * this.pageSize();
    const expected = Math.min(this.pageSize(), this.maxTotal() - first);
    return placeholders(expected - this.visibleItems().length);
  });

  protected readonly total = computed(() => {
    const shownTotal = this.shownCatalog()?.total ?? 0;
    return this.pending() ? (this.knownPage()?.total ?? shownTotal) : shownTotal;
  });
  protected readonly totalPages = computed(() => Math.ceil(this.total() / this.pageSize()));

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
  protected readonly pageSizeOptions: readonly SelectOption[] = [
    { value: '6', label: '6' },
    { value: '', label: '12' },
    { value: '24', label: '24' },
    { value: '48', label: '48' },
  ];
  protected readonly skeletonCards = computed(() => placeholders(this.pageSize()));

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

  protected goToPage(page: number): void {
    // Unlike filters, pages go in the history, so the back button works
    this.saveInUrl(this.filtersModel(), page, false);
    window.scrollTo({ top: 0 });
  }

  protected clearFilters(): void {
    // Clearing the filters keeps the chosen order and page size
    const { sort, order, pageSize } = this.urlFilters();
    this.filtersForm().reset({ ...EMPTY_FILTERS, sort, order, pageSize });
  }

  private saveCatalog(catalog: LoadedCatalog): void {
    this.savedCatalogs.update((saved) => {
      const others = saved.filter((other) => !haveSameQuery(other.query, catalog.query));
      return [catalog, ...others].slice(0, MAX_SAVED_CATALOGS);
    });
  }

  private saveFiltersInUrl(filters: CatalogFiltersForm): void {
    // The change came from the URL, so there is nothing to save
    if (haveSameFilters(filters, this.urlFilters())) return;

    // Back to the first page in the same navigation, so there is only one request.
    // Changing filters does not fill the browser history
    this.saveInUrl(filters, 1, true);
  }

  private saveInUrl(filters: CatalogFiltersForm, page: number, replaceUrl: boolean): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toUrlParams(filters, page),
      replaceUrl,
    });
  }
}

function haveSameQuery(first: CatalogQuery, second: CatalogQuery): boolean {
  return first.page === second.page && haveSameFilters(first.filters, second.filters);
}

// One number per card, none when the count is zero or less
function placeholders(count: number): number[] {
  return Array.from({ length: Math.max(count, 0) }, (_, index) => index);
}
