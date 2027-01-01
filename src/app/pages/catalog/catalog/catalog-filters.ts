import { ParamMap, Params } from '@angular/router';
import { ItemSort, ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { Item, ItemType } from '#contexts/items/domain/entities/item.entity';

// What the form edits. An empty type means every type
export type CatalogFiltersForm = {
  search: string;
  type: string;
  onlyAvailable: boolean;
  sort: string;
  // Empty means ascending
  order: string;
  // Empty means the default size
  pageSize: string;
};

export const DEFAULT_PAGE_SIZE = 12;

// The choices of each field. The empty value is the default one
export const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'book', label: 'Books' },
  { value: 'game', label: 'Videogames' }
];

export const SORT_OPTIONS = [
  { value: '', label: 'Title' },
  { value: 'creator', label: 'Author' },
  { value: 'available', label: 'Available copies' },
  { value: 'added', label: 'Date added' }
];

export const ORDER_OPTIONS = [
  { value: '', label: 'Ascending' },
  { value: 'desc', label: 'Descending' }
];

export const PAGE_SIZE_OPTIONS = [
  { value: '6', label: '6' },
  { value: '', label: '12' },
  { value: '24', label: '24' },
  { value: '48', label: '48' }
];

export const EMPTY_FILTERS: CatalogFiltersForm = {
  search: '',
  type: '',
  onlyAvailable: false,
  sort: '',
  order: '',
  pageSize: ''
};

// Title is the default order, so it is not written in the URL
const URL_SORTS = ['creator', 'available', 'added'] as const satisfies readonly ItemSort[];

// The default one is not written in the URL
const URL_PAGE_SIZES = ['6', '24', '48'];

// Anyone can write anything in the URL, so unknown values are ignored
export function readFiltersFromUrl(queryParams: ParamMap): CatalogFiltersForm {
  const type = queryParams.get('type');
  const sort = queryParams.get('sort');
  const size = queryParams.get('size') ?? '';
  return {
    search: queryParams.get('search') ?? '',
    type: isItemType(type) ? type : '',
    onlyAvailable: queryParams.get('available') === 'true',
    sort: isUrlSort(sort) ? sort : '',
    order: queryParams.get('order') === 'desc' ? 'desc' : '',
    pageSize: URL_PAGE_SIZES.includes(size) ? size : ''
  };
}

// Anything that is not a number from 1 to 9999 is the first page
export function readPageFromUrl(queryParams: ParamMap): number {
  const page = queryParams.get('page') ?? '';
  return /^[1-9]\d{0,3}$/.test(page) ? Number(page) : 1;
}

// null removes the parameter from the URL
export function toUrlParams(filters: CatalogFiltersForm, page: number): Params {
  return {
    search: filters.search || null,
    type: filters.type || null,
    available: filters.onlyAvailable || null,
    sort: filters.sort || null,
    order: filters.order || null,
    size: filters.pageSize || null,
    page: page > 1 ? page : null
  };
}

// Empty fields are left out, and the API uses its defaults
export function toItemQuery(filters: CatalogFiltersForm, page: number): ItemQuery {
  return {
    // Trimmed only here, so the field keeps the space between two words
    search: filters.search.trim() || undefined,
    type: isItemType(filters.type) ? filters.type : undefined,
    available: filters.onlyAvailable || undefined,
    sort: isUrlSort(filters.sort) ? filters.sort : undefined,
    order: filters.order === 'desc' ? 'desc' : undefined,
    limit: getPageSize(filters),
    offset: (page - 1) * getPageSize(filters)
  };
}

export function getPageSize(filters: CatalogFiltersForm): number {
  return Number(filters.pageSize) || DEFAULT_PAGE_SIZE;
}

// The order does not hide any item, so it does not count
export function hasActiveFilters(filters: CatalogFiltersForm): boolean {
  return filters.search.trim() !== '' || filters.type !== '' || filters.onlyAvailable;
}

// Same rules as the API, to show matches before it answers
export function matchesFilters(item: Item, filters: CatalogFiltersForm): boolean {
  const search = filters.search.trim().toLowerCase();
  const matchesSearch = [item.title, item.creator].some((text) =>
    text.toLowerCase().includes(search)
  );

  if (!matchesSearch) return false;
  if (filters.type && item.type !== filters.type) return false;
  if (filters.onlyAvailable && item.availableCopies === 0) return false;
  return true;
}

// Every result of narrower is also a result of wider
export function isNarrowerThan(narrower: CatalogFiltersForm, wider: CatalogFiltersForm): boolean {
  const narrowerSearch = narrower.search.trim().toLowerCase();
  return (
    narrowerSearch.includes(wider.search.trim().toLowerCase()) &&
    (!wider.type || narrower.type === wider.type) &&
    (!wider.onlyAvailable || narrower.onlyAvailable)
  );
}

export function haveSameFilters(first: CatalogFiltersForm, second: CatalogFiltersForm): boolean {
  return (
    first.search === second.search &&
    first.type === second.type &&
    first.onlyAvailable === second.onlyAvailable &&
    first.sort === second.sort &&
    first.order === second.order &&
    first.pageSize === second.pageSize
  );
}

function isUrlSort(value: string | null): value is (typeof URL_SORTS)[number] {
  return URL_SORTS.some((sort) => sort === value);
}

function isItemType(value: string | null): value is ItemType {
  return value === 'book' || value === 'game';
}
