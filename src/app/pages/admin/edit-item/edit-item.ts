import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ItemForm } from '#app/components/items/item-form/item-form';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { toItemSlug } from '#app/routes/item-slug';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { FindItemUseCase } from '#contexts/items/application/usecases/find-item.usecase';
import { UpdateItemUseCase } from '#contexts/items/application/usecases/update-item.usecase';
import { Item } from '#contexts/items/domain/entities/item.entity';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

@Component({
  imports: [ItemForm, RouterLink, Skeleton],
  selector: 'app-edit-item',
  templateUrl: './edit-item.html',
})
export class EditItem {
  // Filled from the :id of the URL
  readonly id = input.required<string>();

  private readonly router = inject(Router);
  private readonly findItemUseCase = inject(FindItemUseCase);
  private readonly updateItemUseCase = inject(UpdateItemUseCase);
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  // Always asked to the API. Not reloaded on tab changes, the total would move while typing
  protected readonly itemRequest = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => this.findItemUseCase.execute({ id, abortSignal }),
  });

  // The last item received, so a reload that fails does not remove the form
  protected readonly loadedItem = linkedSignal<{ id: string; item?: Item }, Item | undefined>({
    source: () => ({
      id: this.id(),
      item: this.itemRequest.hasValue() ? this.itemRequest.value() : undefined,
    }),
    computation: ({ id, item }, previous) =>
      item ?? (previous?.source.id === id ? previous.value : undefined),
  });

  // A malformed id gets 400, a missing item 404
  protected readonly notFound = computed(() => {
    const error = this.itemRequest.error();
    return error instanceof ApiError && (error.status === 400 || error.status === 404);
  });

  // An arrow function, so `this` is still the page when the form calls it
  protected readonly saveItem = async (newItem: NewItem): Promise<void> => {
    const loadedItem = this.loadedItem();
    if (!loadedItem) return;

    try {
      const item = await this.updateItemUseCase.execute({
        id: loadedItem.id,
        newItem,
        expectedTotalCopies: loadedItem.totalCopies,
      });
      this.catalogCache.clear();
      this.toastService.showSuccess('Changes saved');
      // Awaited, so the button stays blocked until the page changes
      await this.router.navigate(['/catalog', toItemSlug(item)], { replaceUrl: true });
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
      // The copies changed: get the new total and let the admin decide
      if (error.status === 409) this.itemRequest.reload();
    }
  };
}
