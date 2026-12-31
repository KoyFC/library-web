import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { errorsInterceptor } from '#app/interceptors/errors.interceptor';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { environment } from '#environment';
import { ItemHttpRepository } from '#contexts/items/infrastructure/item.http.repository';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';
import { LoanHttpRepository } from '#contexts/loans/infrastructure/loan.http.repository';
import { LoanRepository } from '#contexts/loans/infrastructure/loan.repository.contract';
import { ItemDetail } from './item-detail';

describe('Reserving', () => {
  const id = '3f9a1c2b-7d4e-4a10-9b2c-5e8f1a0d6c33';
  const itemUrl = `${environment.apiUrl}/items/${id}`;
  const loansUrl = `${environment.apiUrl}/loans`;
  const myLoansUrl = `${loansUrl}/me`;
  const dune = {
    id,
    type: 'book',
    title: 'Dune',
    creator: 'Frank Herbert',
    description: null,
    total_copies: 3,
    available_copies: 3,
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
  // detail is 1 for a single click and 2 for the second click of a double click
  const click = (detail = 1) => {
    const button = harness.routeNativeElement!.querySelector('app-confirm-button button')!;
    button.dispatchEvent(new MouseEvent('click', { detail }));
    harness.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'catalog/:slug', component: ItemDetail }],
          withComponentInputBinding(),
        ),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: ItemRepository, useClass: ItemHttpRepository },
        { provide: LoanRepository, useClass: LoanHttpRepository },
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
    harness = await RouterTestingHarness.create(`/catalog/dune-${id}`);
    await settle();
    http.expectOne(itemUrl).flush(dune);
    http.expectOne(myLoansUrl).flush([]);
    await settle();
  });

  afterEach(() => http.verify());

  it('does not reserve with a double click', () => {
    click(1);
    click(2);

    http.expectNone(loansUrl);
  });

  it('creates only one reservation when confirmed twice in a row', async () => {
    click();
    click();
    click();
    click();

    const request = http.expectOne(loansUrl);
    expect(request.request.body).toEqual({ item_id: id });
    request.flush({
      id: '9',
      user_id: '1',
      item_id: id,
      item_title: 'Dune',
      status: 'reserved',
      reason: null,
      pickup_pending: false,
      needs_review: false,
      expires_at: null,
      status_since: '2026-01-01T00:00:00.000Z',
      borrowed_at: null,
      due_at: null,
      returned_at: null,
      overdue: false,
    });
    await settle();
    expect(harness.routeNativeElement!.textContent).toContain('2 of 3 available');
  });

  it('shows one toast and asks for the item again when it fails', async () => {
    click();
    click();
    http
      .expectOne(loansUrl)
      .flush({ message: 'There are no copies left' }, { status: 409, statusText: '' });
    await settle();

    http.expectOne(itemUrl).flush({ ...dune, available_copies: 0 });
    http.expectOne(myLoansUrl).flush([]);
    await settle();
    expect(TestBed.inject(ToastService).toasts().length).toBe(1);
    expect(harness.routeNativeElement!.textContent).toContain('Not available');
  });
});
