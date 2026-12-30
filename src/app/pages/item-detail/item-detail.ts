import { Location } from '@angular/common';
import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TYPE_LABELS } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { getItemId } from '#app/routes/item-slug';
import { SessionService } from '#app/services/session/session.service';
import { FindItemUseCase } from '#contexts/items/application/usecases/find-item.usecase';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

@Component({
  imports: [RouterLink, Skeleton],
  selector: 'app-item-detail',
  styleUrl: './item-detail.css',
  templateUrl: './item-detail.html',
})
export class ItemDetail {
  // Filled from the :slug of the URL
  readonly slug = input.required<string>();
  private readonly id = computed(() => getItemId(this.slug()));

  private readonly findItemUseCase = inject(FindItemUseCase);
  private readonly location = inject(Location);
  protected readonly session = inject(SessionService);
  protected readonly typeLabels = TYPE_LABELS;

  protected readonly itemRequest = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => this.findItemUseCase.execute({ id, abortSignal }),
  });

  // The catalog card sends its item with the link. A typed URL has none
  private readonly savedItem = computed(() => {
    const state = this.location.getState() as { item?: Item } | null;
    return state?.item?.id === this.id() ? state.item : undefined;
  });

  // The saved item only fills the wait, the answer of the API replaces it
  protected readonly shownItem = computed(() => {
    if (this.itemRequest.hasValue()) return this.itemRequest.value();
    return this.itemRequest.isLoading() ? this.savedItem() : undefined;
  });

  // A malformed id gets 400, a missing item 404
  protected readonly notFound = computed(() => {
    const error = this.itemRequest.error();
    return error instanceof ApiError && (error.status === 400 || error.status === 404);
  });
}
