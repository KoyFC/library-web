import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { FakeSessionLock } from '#app/services/session-lock/session-lock.fake';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let session: SessionService;
  let client: HttpClient;
  let http: HttpTestingController;

  const logIn = () =>
    session.save({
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

  // Sends a request and returns the header it carried
  const headerSentTo = (url: string) => {
    client.get(url).subscribe();
    const request = http.expectOne(url);
    request.flush({});
    return request.request.headers.get('Authorization');
  };

  const url = `${environment.apiUrl}/users/me`;
  const refreshUrl = `${environment.apiUrl}/auth/refresh`;
  const newTokens = { token: 'new-access', refresh_token: 'new-refresh' };
  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  // Lets the code after an await run
  const nextRequest = () => new Promise((resolve) => setTimeout(resolve));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: SessionLock, useClass: FakeSessionLock },
        { provide: AuthRepository, useClass: AuthHttpRepository },
      ],
    });
    session = TestBed.inject(SessionService);
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('adds the token to API requests', () => {
    logIn();

    expect(headerSentTo(`${environment.apiUrl}/users/me`)).toBe('Bearer access');
  });

  it('adds nothing without a session', () => {
    expect(headerSentTo(`${environment.apiUrl}/users/me`)).toBeNull();
  });

  it('adds nothing to the auth routes', () => {
    logIn();

    expect(headerSentTo(`${environment.apiUrl}/auth/login`)).toBeNull();
  });

  it('adds nothing to other websites', () => {
    logIn();

    expect(headerSentTo('https://example.com/users/me')).toBeNull();
    expect(headerSentTo(`${environment.apiUrl}.example.com/users/me`)).toBeNull();
  });

  it('renews the token and repeats the request', async () => {
    logIn();
    const done = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).flush(newTokens);
    await nextRequest();
    const retry = http.expectOne(url);
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new-access');
    retry.flush('ok');

    await expect(done).resolves.toBe('ok');
  });

  it('renews once for two rejected requests', async () => {
    logIn();
    client.get(url).subscribe();
    client.get(url).subscribe();
    for (const request of http.match(url)) request.flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).flush(newTokens);
    await nextRequest();

    const retries = http.match(url);
    expect(retries.length).toBe(2);
    for (const retry of retries) retry.flush({});
  });

  it('does not renew again when the second try is rejected', async () => {
    logIn();
    const done = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).flush(newTokens);
    await nextRequest();
    http.expectOne(url).flush(null, unauthorized);

    await expect(done).rejects.toMatchObject({ status: 401 });
    await nextRequest();
    http.expectNone(refreshUrl);
  });

  it('does not renew for other errors or for the auth routes', async () => {
    logIn();
    const forbidden = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, { status: 403, statusText: 'Forbidden' });
    const login = firstValueFrom(client.post(`${environment.apiUrl}/auth/login`, {}));
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(null, unauthorized);

    await expect(forbidden).rejects.toMatchObject({ status: 403 });
    await expect(login).rejects.toMatchObject({ status: 401 });
    await nextRequest();
    http.expectNone(refreshUrl);
  });

  it('keeps the session when the renewal cannot reach the server', async () => {
    logIn();
    const done = firstValueFrom(client.get(url));
    http.expectOne(url).flush(null, unauthorized);
    await nextRequest();
    http.expectOne(refreshUrl).error(new ProgressEvent('error'));

    await expect(done).rejects.toMatchObject({ message: 'Cannot reach the server' });
    expect(session.isAuthenticated()).toBe(true);
  });
});
