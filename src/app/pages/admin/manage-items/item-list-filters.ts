import { ParamMap, Params } from '@angular/router';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';

export const ITEMS_PER_PAGE = 24;

export const SHOW_OPTIONS = [
  { value: 'all', label: 'Everything' },
  { value: 'visible', label: 'Visible' },
  { value: 'hidden', label: 'Hidden' },
];

export type ItemListFilters = { search: string; show: string };

// Anyone can write anything in the URL, so an unknown value shows everything
export function readListFilters(queryParams: ParamMap): ItemListFilters {
  const show = queryParams.get('show') ?? '';
  return {
    search: queryParams.get('search') ?? '',
    show: SHOW_OPTIONS.some((option) => option.value === show) ? show : 'all',
  };
}

// null removes the parameter from the URL
export function toListParams({ search, show }: ItemListFilters, page: number): Params {
  return {
    search: search.trim() || null,
    show: show === 'all' ? null : show,
    page: page > 1 ? page : null,
  };
}

export function toListQuery({ search, show }: ItemListFilters, page: number): ItemQuery {
  return {
    search: search.trim() || undefined,
    // Without it, the API sends visible and hidden items
    hidden: show === 'all' ? undefined : show === 'hidden',
    limit: ITEMS_PER_PAGE,
    offset: (page - 1) * ITEMS_PER_PAGE,
  };
}
