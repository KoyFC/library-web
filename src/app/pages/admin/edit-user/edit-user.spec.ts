import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { errorsInterceptor } from '#app/interceptors/errors.interceptor';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { UserHttpRepository } from '#contexts/users/infrastructure/user.http.repository';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';
import { EditUser } from './edit-user';

// Where the page goes after saving
@Component({ template: '' })
class OtherPage {}

describe('Editing a user', () => {
  const id = '3f9a1c2b-7d4e-4a10-9b2c-5e8f1a0d6c33';
  const userUrl = `${environment.apiUrl}/users/${id}`;
  const bob = {
    id,
    email: 'bob@example.com',
    name: 'Bob',
    role: 'member',
    created_at: '2026-01-01T00:00:00.000Z'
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
  const write = (label: string, value: string) => {
    input(label).value = value;
    input(label).dispatchEvent(new Event('input'));
    harness.detectChanges();
  };
  const submitForm = (selector: string) => {
    harness.routeNativeElement!.querySelector(selector)!.dispatchEvent(new Event('submit'));
    harness.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'admin/users/:id/edit', component: EditUser },
            { path: '**', component: OtherPage }
          ],
          withComponentInputBinding()
        ),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: UserRepository, useClass: UserHttpRepository }
      ]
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
        createdAt: new Date()
      }
    });
    harness = await RouterTestingHarness.create(`/admin/users/${id}/edit`);
    await settle();
    http.expectOne(userUrl).flush(bob);
    await settle();
  });

  afterEach(() => http.verify());

  it('changes the role without losing or sending the rest', async () => {
    write('Name', 'Robert');
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    harness.detectChanges();
    write('Email to confirm', 'BOB@example.com');
    submitForm('app-role-form form');

    const roleRequest = http.expectOne(userUrl);
    expect(roleRequest.request.body).toEqual({ role: 'admin' });
    // Another admin changed the email meanwhile
    roleRequest.flush({ ...bob, role: 'admin', email: 'new@example.com' });
    await settle();
    expect(input('Name').value).toBe('Robert');

    submitForm('form');
    const saveRequest = http.expectOne(userUrl);
    expect(saveRequest.request.body).toEqual({ name: 'Robert' });
    saveRequest.flush({ ...bob, role: 'admin', name: 'Robert' });
    await settle();
  });
});
