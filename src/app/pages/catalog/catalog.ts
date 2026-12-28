import { Component, inject, resource } from '@angular/core';
import { FindCatalogItemsUseCase } from '#contexts/items/application/usecases/find-catalog-items.usecase';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly findCatalogItemsUseCase = inject(FindCatalogItemsUseCase);

  protected readonly catalogItems = resource({
    loader: () => this.findCatalogItemsUseCase.execute({}),
  });
}
