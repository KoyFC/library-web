import { Item } from '#contexts/items/domain/entities/item.entity';
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import {
  CatalogFiltersForm,
  getPageSize,
  haveSameFilters,
  isNarrowerThan,
  matchesFilters
} from './catalog-filters';

// What the API is asked for
export type CatalogQuery = {
  filters: CatalogFiltersForm;
  page: number;
};

// An answer, and what was asked to get it
export type LoadedCatalog = ItemPage & { query: CatalogQuery };

// What is on screen while the API has not answered yet, and also after it has
export type CatalogPreview = {
  // The screen does not yet show what the controls ask for
  pending: boolean;
  items: Item[];
  total: number;
  totalKnown: boolean;
  totalPages: number;
  // Items that are not on screen can still arrive
  mayHaveMore: boolean;
  // Another order or page is loading
  dimmed: boolean;
  // One skeleton for each empty place that can still be filled
  missingCards: number[];
};

export function previewCatalog(
  target: CatalogQuery,
  shown: LoadedCatalog,
  saved: LoadedCatalog[]
): CatalogPreview {
  // 1. The API already answered what the controls ask for
  if (haveSameQuery(shown.query, target)) return completePreview(target, shown, false);

  // 2. An earlier answer is enough to build the page here
  const known = findKnownPage(target, [...saved, shown]);
  if (known) return completePreview(target, known, true);

  // 3. We have to wait, and show what we can meanwhile
  return hasSameResults(shown.query.filters, target.filters)
    ? previewSameResults(target, shown)
    : previewNewFilters(target, shown);
}

// The whole page is on screen, nothing else is coming
function completePreview(
  target: CatalogQuery,
  { items, total }: ItemPage,
  pending: boolean
): CatalogPreview {
  return {
    pending,
    items,
    total,
    totalKnown: true,
    totalPages: countPages(target, total),
    mayHaveMore: false,
    dimmed: false,
    missingCards: []
  };
}

// Only the order, the page or the page size changed, so the total is still right
function previewSameResults(target: CatalogQuery, shown: LoadedCatalog): CatalogPreview {
  const { items, total } = shown;
  // A bigger first page: what is on screen stays, and more items go below
  const growing =
    hasSameOrder(shown.query.filters, target.filters) &&
    shown.query.page === 1 &&
    total > items.length &&
    getPageSize(target.filters) > items.length;
  const mayHaveMore = growing || items.length === 0;

  return {
    pending: true,
    items,
    total,
    totalKnown: true,
    totalPages: countPages(target, total),
    mayHaveMore,
    // The items on screen are going to be replaced
    dimmed: !growing,
    missingCards: mayHaveMore ? emptyCards(target, total, items.length) : []
  };
}

// The search or a filter changed: keep the items that still match
function previewNewFilters(target: CatalogQuery, shown: LoadedCatalog): CatalogPreview {
  const items = shown.items.filter((item) => matchesFilters(item, target.filters));

  // The most results there can be. Only known when the new filters remove results
  let maxTotal = Infinity;
  if (isNarrowerThan(target.filters, shown.query.filters)) {
    const removed = shown.items.length - items.length;
    maxTotal = shown.total - removed;
  }

  return {
    pending: true,
    items,
    total: shown.total,
    totalKnown: false,
    totalPages: countPages(target, shown.total),
    mayHaveMore: true,
    dimmed: !hasSameOrder(shown.query.filters, target.filters),
    missingCards: emptyCards(target, maxTotal, items.length)
  };
}

function countPages(target: CatalogQuery, total: number): number {
  return Math.ceil(total / getPageSize(target.filters));
}

// Places of the page that can still be filled
function emptyCards(target: CatalogQuery, maxTotal: number, shownCount: number): number[] {
  const pageSize = getPageSize(target.filters);
  const itemsBefore = (target.page - 1) * pageSize;
  const itemsInPage = Math.min(pageSize, maxTotal - itemsBefore);
  return placeholders(itemsInPage - shownCount);
}

export function haveSameQuery(first: CatalogQuery, second: CatalogQuery): boolean {
  return first.page === second.page && haveSameFilters(first.filters, second.filters);
}

// One number per card, none when the count is zero or less
export function placeholders(count: number): number[] {
  return Array.from({ length: Math.max(count, 0) }, (_, index) => index);
}

// Builds the target page with the answers we already have, if they are enough
function findKnownPage(target: CatalogQuery, answers: LoadedCatalog[]): ItemPage | undefined {
  const sameQuery = answers.find((answer) => haveSameQuery(answer.query, target));
  if (sameQuery) return sameQuery;

  // An answer with every one of its results, that we can filter and cut here
  const complete = answers.find(
    ({ query, items, total }) =>
      query.page === 1 &&
      total <= items.length &&
      hasSameOrder(query.filters, target.filters) &&
      isNarrowerThan(target.filters, query.filters)
  );
  if (!complete) return undefined;

  const matches = complete.items.filter((item) => matchesFilters(item, target.filters));
  const pageSize = getPageSize(target.filters);
  const start = (target.page - 1) * pageSize;
  return { items: matches.slice(start, start + pageSize), total: matches.length };
}

// The same items match, maybe in another order
function hasSameResults(first: CatalogFiltersForm, second: CatalogFiltersForm): boolean {
  return isNarrowerThan(first, second) && isNarrowerThan(second, first);
}

function hasSameOrder(first: CatalogFiltersForm, second: CatalogFiltersForm): boolean {
  return first.sort === second.sort && first.order === second.order;
}
