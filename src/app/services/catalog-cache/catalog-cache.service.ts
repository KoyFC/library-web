import { computed, inject, linkedSignal, Service } from '@angular/core';
import { SessionService } from '#app/services/session/session.service';
import {
  CatalogQuery,
  haveSameQuery,
  LoadedCatalog,
} from '#app/pages/catalog/catalog/catalog-preview';

const MAX_SAVED_CATALOGS = 10;

// Keeps the last answers while the app is open, so going back to the catalog does not wait
@Service()
export class CatalogCacheService {
  private readonly session = inject(SessionService);
  private readonly userId = computed(() => this.session.user()?.id);

  // Newest first. Starts empty again when the user changes
  private readonly savedCatalogs = linkedSignal<string | undefined, LoadedCatalog[]>({
    source: this.userId,
    computation: () => [],
  });
  readonly catalogs = this.savedCatalogs.asReadonly();

  find(query: CatalogQuery): LoadedCatalog | undefined {
    return this.savedCatalogs().find((saved) => haveSameQuery(saved.query, query));
  }

  save(catalog: LoadedCatalog): void {
    this.savedCatalogs.update((saved) => {
      const others = saved.filter((other) => !haveSameQuery(other.query, catalog.query));
      return [catalog, ...others].slice(0, MAX_SAVED_CATALOGS);
    });
  }

  clear(): void {
    this.savedCatalogs.set([]);
  }
}
