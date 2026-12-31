import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ItemForm } from '#app/components/items/item-form/item-form';
import { toItemSlug } from '#app/routes/item-slug';
import { CatalogCacheService } from '#app/services/catalog-cache/catalog-cache.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { CreateItemUseCase } from '#contexts/items/application/usecases/create-item.usecase';
import { NewItem } from '#contexts/items/domain/entities/new-item.entity';
import { ApiError } from '#contexts/shared/domain/errors/api.error';

@Component({
  imports: [ItemForm, RouterLink],
  selector: 'app-create-item',
  templateUrl: './create-item.html',
})
export class CreateItem {
  private readonly router = inject(Router);
  private readonly createItemUseCase = inject(CreateItemUseCase);
  private readonly catalogCache = inject(CatalogCacheService);
  private readonly toastService = inject(ToastService);
  protected readonly session = inject(SessionService);

  protected readonly maybeCreated = signal(false);

  // An arrow function, so `this` is still the page when the form calls it
  protected readonly createItem = async (newItem: NewItem): Promise<void> => {
    this.maybeCreated.set(false);
    try {
      const item = await this.createItemUseCase.execute(newItem);
      this.catalogCache.clear();
      this.toastService.showSuccess('Item created');
      // Awaited, so the button stays blocked until the page changes
      await this.router.navigate(['/catalog', toItemSlug(item)], { replaceUrl: true });
    } catch (error) {
      // The interceptor already showed the toast
      if (!(error instanceof ApiError)) throw error;
      // No clear answer: the item may exist, and trying again would repeat it
      this.maybeCreated.set(error.status === 0 || error.status >= 500);
    }
  };
}
