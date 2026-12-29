import { Item } from '#contexts/items/domain/entities/item.entity';
import { ItemPage } from '#contexts/items/domain/entities/item-page.entity';
import {
  CatalogFiltersForm,
  getPageSize,
  haveSameFilters,
  isNarrowerThan,
  matchesFilters,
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
  saved: LoadedCatalog[],
): CatalogPreview {
  const pending = !haveSameQuery(shown.query, target);
  const known = pending ? findKnownPage(target, [...saved, shown]) : undefined;
  const pageSize = getPageSize(target.filters);
  // The same items in another order or page
  const sameResults =
    isNarrowerThan(target.filters, shown.query.filters) &&
    isNarrowerThan(shown.query.filters, target.filters);
  const sameOrder = hasSameOrder(shown.query.filters, target.filters);
  // A bigger page of the same results, so there are empty places to fill
  const growing =
    sameResults &&
    sameOrder &&
    shown.query.page === 1 &&
    shown.total > shown.items.length &&
    pageSize > shown.items.length;

  // Another order or page can not be previewed, so the items stay as they are
  let items = shown.items;
  if (known) items = known.items;
  else if (pending && !sameResults) {
    items = shown.items.filter((item) => matchesFilters(item, target.filters));
  }

  const waiting = pending && !known;
  const mayHaveMore = waiting && (!sameResults || growing || items.length === 0);
  const total = known?.total ?? shown.total;

  let missingCards: number[] = [];
  if (mayHaveMore) {
    // The most results that can still match
    let maxTotal = Infinity;
    if (sameResults) maxTotal = shown.total;
    else if (isNarrowerThan(target.filters, shown.query.filters)) {
      // Items on screen that stopped matching are not coming back
      maxTotal = shown.total - (shown.items.length - items.length);
    }
    const first = (target.page - 1) * pageSize;
    missingCards = placeholders(Math.min(pageSize, maxTotal - first) - items.length);
  }

  return {
    pending,
    items,
    total,
    totalKnown: !waiting || sameResults,
    totalPages: Math.ceil(total / pageSize),
    mayHaveMore,
    dimmed: waiting && !growing && (sameResults || !sameOrder),
    missingCards,
  };
}

export function haveSameQuery(first: CatalogQuery, second: CatalogQuery): boolean {
  return first.page === second.page && haveSameFilters(first.filters, second.filters);
}

// One number per card, none when the count is zero or less
export function placeholders(count: number): number[] {
  return Array.from({ length: Math.max(count, 0) }, (_, index) => index);
}

// What the answers we have already tell about the target page
function findKnownPage(target: CatalogQuery, answers: LoadedCatalog[]): ItemPage | undefined {
  const exact = answers.find(({ query }) => haveSameQuery(query, target));
  if (exact) return exact;

  // One page with every result of wider filters, in the same order, can be filtered here
  const wider = answers.find(
    ({ query, items, total }) =>
      query.page === 1 &&
      total <= items.length &&
      hasSameOrder(query.filters, target.filters) &&
      isNarrowerThan(target.filters, query.filters),
  );
  if (!wider) return undefined;

  const matches = wider.items.filter((item) => matchesFilters(item, target.filters));
  const pageSize = getPageSize(target.filters);
  const first = (target.page - 1) * pageSize;
  return { items: matches.slice(first, first + pageSize), total: matches.length };
}

function hasSameOrder(first: CatalogFiltersForm, second: CatalogFiltersForm): boolean {
  return first.sort === second.sort && first.order === second.order;
}
