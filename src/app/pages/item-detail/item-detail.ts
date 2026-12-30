import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TYPE_LABELS } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { getItemId } from '#app/routes/item-slug';
import { SessionService } from '#app/services/session/session.service';
import { FindItemUseCase } from '#contexts/items/application/usecases/find-item.usecase';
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
  protected readonly session = inject(SessionService);
  protected readonly typeLabels = TYPE_LABELS;

  protected readonly itemRequest = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => this.findItemUseCase.execute({ id, abortSignal }),
  });

  // A malformed id gets 400, a missing item 404
  protected readonly notFound = computed(() => {
    const error = this.itemRequest.error();
    return error instanceof ApiError && (error.status === 400 || error.status === 404);
  });
}
