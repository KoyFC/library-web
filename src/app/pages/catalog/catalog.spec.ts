import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { authInterceptor } from '#app/interceptors/auth.interceptor';
import { errorsInterceptor } from '#app/interceptors/errors.interceptor';
import { FakeSessionLock } from '#app/services/session-lock/session-lock.fake';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { environment } from '#environment';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { ItemHttpRepository } from '#contexts/items/infrastructure/item.http.repository';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';
import { Catalog } from './catalog';

describe('Catalog requests', () => {
  const itemsUrl = `${environment.apiUrl}/items`;
  const dune = {
    id: '1',
    type: 'book',
    title: 'Dune',
    creator: 'Frank Herbert',
    description: null,
    total_copies: 1,
    available_copies: 1,
    created_at: '2026-01-01T00:00:00.000Z',
    hidden_at: null,
  };
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  // Lets the code after an await run, then updates the screen
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    harness.detectChanges();
  };
  const openCatalog = async (url: string) => {
    harness = await RouterTestingHarness.create(url);
    await settle();
  };
  const itemRequests = () => http.match((request) => request.url === itemsUrl);
  const nextRequest = () => http.expectOne((request) => request.url === itemsUrl);
  const screenText = () => harness.routeNativeElement!.textContent;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'catalog', component: Catalog }]),
        provideHttpClient(withInterceptors([errorsInterceptor, authInterceptor])),
        provideHttpClientTesting(),
        { provide: SessionLock, useClass: FakeSessionLock },
        { provide: AuthRepository, useClass: AuthHttpRepository },
        { provide: ItemRepository, useClass: ItemHttpRepository },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(SessionService).save({
      token: 'access',
      refreshToken: 'refresh',
      user: {
        id: '1',
        email: 'ana@example.com',
        name: 'Ana',
        role: 'member',
        createdAt: new Date(),
      },
    });
  });

  afterEach(() => http.verify());

  it('cancels a replaced request without showing an error', async () => {
    await openCatalog('/catalog?search=old');
    const oldRequest = nextRequest();

    await harness.navigateByUrl('/catalog?search=new');
    await settle();

    expect(oldRequest.cancelled).toBe(true);
    nextRequest().flush({ items: [dune], total: 1 });
    await settle();
    expect(screenText()).toContain('Dune');
    expect(TestBed.inject(ToastService).toasts()).toEqual([]);
  });

  it('asks only once, for the first page, when a filter changes', async () => {
    await openCatalog('/catalog?page=3');
    nextRequest().flush({ items: [dune], total: 30 });
    await settle();

    const typeSelect = harness.routeNativeElement!.querySelector('select')!;
    typeSelect.value = 'game';
    typeSelect.dispatchEvent(new Event('change'));
    await settle();

    const requests = itemRequests();
    expect(requests.length).toBe(1);
    expect(requests[0].request.params.get('type')).toBe('game');
    expect(requests[0].request.params.get('offset')).toBe('0');
    requests[0].flush({ items: [], total: 0 });
  });
});
