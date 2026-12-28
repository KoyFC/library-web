import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ItemCard } from '#app/components/item-card/item-card';
import { Skeleton } from '#app/components/skeleton/skeleton';
import { SessionService } from '#app/services/session/session.service';
import { FindCatalogItemsUseCase } from '#contexts/items/application/usecases/find-catalog-items.usecase';

@Component({
  imports: [ItemCard, RouterLink, Skeleton],
  selector: 'app-catalog',
  styleUrl: './catalog.css',
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly findCatalogItemsUseCase = inject(FindCatalogItemsUseCase);
  protected readonly session = inject(SessionService);

  protected readonly catalogItems = resource({
    loader: () => this.findCatalogItemsUseCase.execute({}),
  });

  protected readonly skeletonCards = [1, 2, 3, 4];
}
