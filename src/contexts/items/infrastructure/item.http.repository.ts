import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { ItemDTO } from '#contexts/items/domain/dtos/item.dto';
import { ItemPageDTO } from '#contexts/items/domain/dtos/item-page.dto';
import { ItemUpdateDTO, NewItemDTO } from '#contexts/items/domain/dtos/new-item.dto';
import { ItemQuery } from '#contexts/items/domain/entities/item-filters.entity';
import { ItemRepository } from './item.repository.contract';

@Service()
export class ItemHttpRepository extends ItemRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/items`;

  override findItemPage(query: ItemQuery, abortSignal?: AbortSignal): Promise<ItemPageDTO> {
    return sendRequest(
      this.http.get<ItemPageDTO>(this.url, {
        params: toQueryParams(query),
        // Without it, a request with no answer would load forever
        timeout: 20_000,
      }),
      abortSignal,
    );
  }

  override findItemById(id: string, abortSignal?: AbortSignal): Promise<ItemDTO> {
    return sendRequest(
      this.http.get<ItemDTO>(`${this.url}/${encodeURIComponent(id)}`, { timeout: 20_000 }),
      abortSignal,
    );
  }

  // Cancelling a POST does not undo it so no abortSignal
  override createItem(newItem: NewItemDTO): Promise<ItemDTO> {
    return sendRequest(this.http.post<ItemDTO>(this.url, newItem, { timeout: 20_000 }));
  }

  override updateItem(id: string, itemUpdate: ItemUpdateDTO): Promise<ItemDTO> {
    const url = `${this.url}/${encodeURIComponent(id)}`;
    return sendRequest(this.http.put<ItemDTO>(url, itemUpdate, { timeout: 20_000 }));
  }

  override hideItem(id: string): Promise<void> {
    const url = `${this.url}/${encodeURIComponent(id)}`;
    return sendRequest(this.http.delete<void>(url, { timeout: 20_000 }));
  }

  override deleteItemPermanently(id: string, force: boolean): Promise<void> {
    const url = `${this.url}/${encodeURIComponent(id)}/permanent`;
    const params: Record<string, string> = force ? { force: 'true' } : {};
    return sendRequest(this.http.delete<void>(url, { params, timeout: 20_000 }));
  }

  override restoreItem(id: string): Promise<ItemDTO> {
    const url = `${this.url}/${encodeURIComponent(id)}/restore`;
    return sendRequest(this.http.post<ItemDTO>(url, null, { timeout: 20_000 }));
  }
}

function toQueryParams(query: ItemQuery): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) params[name] = String(value);
  }
  return params;
}
