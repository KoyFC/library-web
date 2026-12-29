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
import {
  CatalogFiltersForm,
  EMPTY_FILTERS,
  getPageSize,
  hasActiveFilters,
  haveSameFilters,
  readFiltersFromUrl,
  readPageFromUrl,
  toItemQuery,
  toUrlParams,
} from './catalog-filters';
import {
  CatalogQuery,
  haveSameQuery,
  LoadedCatalog,
  placeholders,
  previewCatalog,
} from './catalog-preview';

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
  private readonly shownCatalog = linkedSignal<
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

  // Missing until there is a first answer
  protected readonly preview = computed(() => {
    const shown = this.shownCatalog();
    return shown && previewCatalog(this.targetQuery(), shown, this.savedCatalogs());
  });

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
  protected readonly skeletonCards = computed(() => placeholders(getPageSize(this.typedFilters())));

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
