import { ParamMap, Params } from '@angular/router';
import { Item, ItemType } from '#contexts/items/domain/entities/item.entity';

// What the form edits. An empty type means every type
export type CatalogFiltersForm = {
  type: string;
  onlyAvailable: boolean;
};

export const EMPTY_FILTERS: CatalogFiltersForm = { type: '', onlyAvailable: false };

// Anyone can write anything in the URL, so unknown values are ignored
export function readFiltersFromUrl(queryParams: ParamMap): CatalogFiltersForm {
  const type = queryParams.get('type');
  return {
    type: isItemType(type) ? type : '',
    onlyAvailable: queryParams.get('available') === 'true',
  };
}

// null removes the parameter from the URL
export function toUrlParams(filters: CatalogFiltersForm): Params {
  return {
    type: filters.type || null,
    available: filters.onlyAvailable || null,
  };
}

export function matchesFilters(item: Item, filters: CatalogFiltersForm): boolean {
  if (filters.type && item.type !== filters.type) return false;
  if (filters.onlyAvailable && item.availableCopies === 0) return false;
  return true;
}

export function haveSameFilters(first: CatalogFiltersForm, second: CatalogFiltersForm): boolean {
  return first.type === second.type && first.onlyAvailable === second.onlyAvailable;
}

function isItemType(value: string | null): value is ItemType {
  return value === 'book' || value === 'game';
}
