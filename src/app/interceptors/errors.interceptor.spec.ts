import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { FakeSessionLock } from '#app/services/session-lock/session-lock.fake';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { ToastService } from '#app/services/toast/toast.service';
import { environment } from '#environment';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { authInterceptor } from './auth.interceptor';
import { errorsInterceptor } from './errors.interceptor';

// Uses both interceptors in the same order as app.config.ts
describe('errorsInterceptor', () => {
  const url = `${environment.apiUrl}/users/me`;
  const loginUrl = `${environment.apiUrl}/auth/login`;
  const refreshUrl = `${environment.apiUrl}/auth/refresh`;
  const unauthorized = { status: 401, statusText: 'Unauthorized' };
  let client: HttpClient;
  let http: HttpTestingController;
  let toastService: ToastService;

  // Lets the code after an await run
  const nextRequest = () => new Promise((resolve) => setTimeout(resolve));
  const toastMessages = () => toastService.toasts().map((toast) => toast.message);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor, authInterceptor])),
        provideHttpClientTesting(),
        { provide: SessionLock, useClass: FakeSessionLock },
        { provide: AuthRepository, useClass: AuthHttpRepository },
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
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

  it('shows one toast and passes the error on', async () => {
    const done = firstValueFrom(client.get(url));
    http
      .expectOne(url)
      .flush({ message: 'Internal server error' }, { status: 500, statusText: 'Server Error' });

    await expect(done).rejects.toMatchObject({ status: 500 });
    expect(toastMessages()).toEqual(['Internal server error']);
  });

  it('shows nothing when the renewal fixes the 401', async () => {
    const done = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).flush({ token: 'new-access', refresh_token: 'new-refresh' });
    await nextRequest();
    http.expectOne(url).flush('ok');

    await expect(done).resolves.toBe('ok');
    expect(toastMessages()).toEqual([]);
  });

  it('shows one toast when the renewal cannot reach the server', async () => {
    const done = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).error(new ProgressEvent('error'));

    await expect(done).rejects.toMatchObject({ status: 0 });
    expect(toastMessages()).toEqual(['Cannot reach the server']);
  });

  it('shows nothing when the session has expired', async () => {
    const done = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).flush(null, unauthorized);

    await expect(done).rejects.toMatchObject({ status: 401 });
    expect(toastMessages()).toEqual([]);
  });

  it('leaves login errors to the form', async () => {
    const done = firstValueFrom(client.post(loginUrl, {}));
    http.expectOne(loginUrl).flush({ message: 'Invalid email or password' }, unauthorized);

    await expect(done).rejects.toMatchObject({ status: 401 });
    expect(toastMessages()).toEqual([]);
  });
});
