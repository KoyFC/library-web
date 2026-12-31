import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { ItemHttpRepository } from '#contexts/items/infrastructure/item.http.repository';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';
import { ManageItems } from './manage-items';

describe('Deleting an item permanently', () => {
  const id = '3f9a1c2b-7d4e-4a10-9b2c-5e8f1a0d6c33';
  const listUrl = `${environment.apiUrl}/items?limit=24&offset=0`;
  const deleteUrl = `${environment.apiUrl}/items/${id}/permanent`;
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  // Lets the code after an await run, then updates the screen
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    harness.detectChanges();
  };

  // Loads the list with one hidden item and opens its delete panel
  const openPanel = async (availableCopies: number) => {
    harness = await RouterTestingHarness.create('/admin/items');
    await settle();
    http.expectOne(listUrl).flush({
      total: 1,
      items: [
        {
          id,
          type: 'book',
          title: 'Dune',
          creator: 'Frank Herbert',
          description: null,
          total_copies: 3,
          available_copies: availableCopies,
          created_at: '2026-01-01T00:00:00.000Z',
          hidden_at: '2026-01-02T00:00:00.000Z',
        },
      ],
    });
    await settle();
    const buttons = [...harness.routeNativeElement!.querySelectorAll('button')];
    buttons.find((button) => button.textContent!.includes('Delete forever'))!.click();
    harness.detectChanges();
  };
  const confirmWith = (title: string) => {
    const panel = harness.routeNativeElement!.querySelector('app-delete-item-form')!;
    const input = panel.querySelector('input')!;
    input.value = title;
    input.dispatchEvent(new Event('input'));
    panel.querySelector('form')!.dispatchEvent(new Event('submit'));
    harness.detectChanges();
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'admin/items', component: ManageItems }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ItemRepository, useClass: ItemHttpRepository },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(SessionService).save({
      token: 'access',
      refreshToken: 'refresh',
      user: {
        id: '1',
        email: 'ada@example.com',
        name: 'Ada',
        role: 'admin',
        createdAt: new Date(),
      },
    });
  });

  afterEach(() => http.verify());

  it('sends nothing when the title is wrong', async () => {
    await openPanel(3);

    confirmWith('dune');

    http.expectNone(deleteUrl);
  });

  it('does not force when every copy is in', async () => {
    await openPanel(3);

    confirmWith(' Dune ');

    http.expectOne(deleteUrl).flush(null, { status: 204, statusText: '' });
    await settle();
    http.expectOne(listUrl).flush({ total: 0, items: [] });
  });

  it('forces only after warning about copies out', async () => {
    await openPanel(1);
    expect(harness.routeNativeElement!.textContent).toContain('2 copies are out');

    confirmWith('Dune');

    http.expectOne(`${deleteUrl}?force=true`).flush(null, { status: 204, statusText: '' });
    await settle();
    http.expectOne(listUrl).flush({ total: 0, items: [] });
  });
});
