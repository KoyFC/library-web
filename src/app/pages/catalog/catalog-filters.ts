import { ParamMap, Params } from '@angular/router';
import { ItemSort, ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemType } from '#contexts/items/domain/entities/item.entity';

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

// Title is the default order, so it is not written in the URL
const URL_SORTS = ['creator', 'available', 'added'] as const satisfies readonly ItemSort[];

// Anyone can write anything in the URL, so unknown values are ignored
export function readFiltersFromUrl(queryParams: ParamMap): CatalogFiltersForm {
  const type = queryParams.get('type');
  const sort = queryParams.get('sort');
  return {
    search: queryParams.get('search') ?? '',
    type: isItemType(type) ? type : '',
    onlyAvailable: queryParams.get('available') === 'true',
    sort: isUrlSort(sort) ? sort : '',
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

// Empty fields are left out, and the API uses its defaults
export function toItemQuery(filters: CatalogFiltersForm): ItemQuery {
  return {
    // Trimmed only here, so the field keeps the space between two words
    search: filters.search.trim() || undefined,
    type: isItemType(filters.type) ? filters.type : undefined,
    available: filters.onlyAvailable || undefined,
    sort: isUrlSort(filters.sort) ? filters.sort : undefined,
    order: filters.order === 'desc' ? 'desc' : undefined,
  };
}

// The order does not hide any item, so it does not count
export function hasActiveFilters(filters: CatalogFiltersForm): boolean {
  return filters.search.trim() !== '' || filters.type !== '' || filters.onlyAvailable;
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

function isUrlSort(value: string | null): value is (typeof URL_SORTS)[number] {
  return URL_SORTS.some((sort) => sort === value);
}

function isItemType(value: string | null): value is ItemType {
  return value === 'book' || value === 'game';
}
