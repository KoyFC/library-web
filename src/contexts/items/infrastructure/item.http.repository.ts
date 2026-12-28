import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { ItemFilters } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemRepository } from './item.repository.contract';

@Service()
export class ItemHttpRepository extends ItemRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/items`;

  override findItems(filters: ItemFilters): Promise<ItemDTO[]> {
    return sendRequest(
      this.http.get<ItemDTO[]>(this.url, {
        params: toQueryParams(filters),
        // Without it, a request with no answer would load forever
        timeout: 20_000,
      }),
    );
  }
}

function toQueryParams(filters: ItemFilters): Record<string, string> {
  const params: Record<string, string> = {};
  if (filters.search) params['search'] = filters.search;
  if (filters.type) params['type'] = filters.type;
  // The API ignores available=false
  if (filters.available) params['available'] = 'true';
  if (filters.hidden !== undefined) params['hidden'] = String(filters.hidden);
  return params;
}
