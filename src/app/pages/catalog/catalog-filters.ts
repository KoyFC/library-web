import { ParamMap, Params } from '@angular/router';
import { Item, ItemType } from '#contexts/items/domain/entities/item.entity';

// An empty key is the default order, by title
type SortKey = '' | 'creator' | 'available' | 'added';

// What the form edits. An empty type means every type
export type CatalogFiltersForm = {
  search: string;
  type: string;
  onlyAvailable: boolean;
  sort: string;
  // Empty means ascending
  order: string;
};

export const EMPTY_FILTERS: CatalogFiltersForm = {
  search: '',
  type: '',
  onlyAvailable: false,
  sort: '',
  order: '',
};

type ItemComparator = (first: Item, second: Item) => number;

const byTitle: ItemComparator = (first, second) => first.title.localeCompare(second.title);

// Ascending order. A negative number puts first before second
const COMPARATORS: Record<SortKey, ItemComparator> = {
  '': byTitle,
  creator: (first, second) => first.creator.localeCompare(second.creator),
  available: (first, second) => first.availableCopies - second.availableCopies,
  added: (first, second) => first.createdAt.getTime() - second.createdAt.getTime(),
};

// Anyone can write anything in the URL, so unknown values are ignored
export function readFiltersFromUrl(queryParams: ParamMap): CatalogFiltersForm {
  const type = queryParams.get('type');
  const sort = queryParams.get('sort');
  return {
    search: queryParams.get('search') ?? '',
    type: isItemType(type) ? type : '',
    onlyAvailable: queryParams.get('available') === 'true',
    sort: isSortKey(sort) ? sort : '',
    order: queryParams.get('order') === 'desc' ? 'desc' : '',
  };
}

// null removes the parameter from the URL
export function toUrlParams(filters: CatalogFiltersForm): Params {
  return {
    search: filters.search || null,
    type: filters.type || null,
    available: filters.onlyAvailable || null,
    sort: filters.sort || null,
    order: filters.order || null,
  };
}

export function matchesFilters(item: Item, filters: CatalogFiltersForm): boolean {
  // Trimmed only here, so the field keeps the space between two words
  const search = filters.search.trim().toLowerCase();
  const matchesSearch = [item.title, item.creator].some((text) =>
    text.toLowerCase().includes(search),
  );

  if (!matchesSearch) return false;
  if (filters.type && item.type !== filters.type) return false;
  if (filters.onlyAvailable && item.availableCopies === 0) return false;
  return true;
}

// Returns a new array, the original one is not reordered
export function sortItems(items: Item[], sort: string, order: string): Item[] {
  const compare = COMPARATORS[isSortKey(sort) ? sort : ''];
  const direction = order === 'desc' ? -1 : 1;
  // Ties are always sorted by title from A to Z
  return [...items].sort(
    (first, second) => compare(first, second) * direction || byTitle(first, second),
  );
}

export function haveSameFilters(first: CatalogFiltersForm, second: CatalogFiltersForm): boolean {
  return (
    first.search === second.search &&
    first.type === second.type &&
    first.onlyAvailable === second.onlyAvailable &&
    first.sort === second.sort &&
    first.order === second.order
  );
}

function isSortKey(value: string | null): value is SortKey {
  return value !== null && Object.hasOwn(COMPARATORS, value);
}

function isItemType(value: string | null): value is ItemType {
  return value === 'book' || value === 'game';
}
