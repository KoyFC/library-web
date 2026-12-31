import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { errorsInterceptor } from '#app/interceptors/errors.interceptor';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { environment } from '#environment';
import { ItemHttpRepository } from '#contexts/items/infrastructure/item.http.repository';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';
import { EditItem } from './edit-item';

// Where the page goes after saving
@Component({ template: '' })
class OtherPage {}

describe('Editing an item', () => {
  const id = '3f9a1c2b-7d4e-4a10-9b2c-5e8f1a0d6c33';
  const itemUrl = `${environment.apiUrl}/items/${id}`;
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
  const input = (label: string) =>
    [...harness.routeNativeElement!.querySelectorAll('label')]
      .find((element) => element.textContent!.includes(label))!
      .querySelector<HTMLInputElement>('input')!;
  const submitForm = () => {
    harness.routeNativeElement!.querySelector('form')!.dispatchEvent(new Event('submit'));
    harness.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'admin/items/:id/edit', component: EditItem },
            { path: '**', component: OtherPage },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(withInterceptors([errorsInterceptor])),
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
    harness = await RouterTestingHarness.create(`/admin/items/${id}/edit`);
    await settle();
    http.expectOne(itemUrl).flush(dune);
    await settle();
  });

  afterEach(() => http.verify());

  it('keeps what was typed and takes the new total after a 409', async () => {
    input('Title').value = 'Dune Messiah';
    input('Title').dispatchEvent(new Event('input'));
    submitForm();

    const first = http.expectOne(itemUrl);
    expect(first.request.body.expected_total_copies).toBe(3);
    first.flush({ message: 'The number of copies has changed' }, { status: 409, statusText: '' });
    await settle();
    http.expectOne(itemUrl).flush({ ...dune, total_copies: 2, available_copies: 2 });
    await settle();

    expect(TestBed.inject(ToastService).toasts().length).toBe(1);
    expect(input('Title').value).toBe('Dune Messiah');
    expect(input('Total copies').value).toBe('2');

    submitForm();
    const second = http.expectOne(itemUrl);
    expect(second.request.body).toMatchObject({
      title: 'Dune Messiah',
      total_copies: 2,
      expected_total_copies: 2,
    });
    second.flush({ ...dune, title: 'Dune Messiah', total_copies: 2, available_copies: 2 });
    await settle();
  });
});
