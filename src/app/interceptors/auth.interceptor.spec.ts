import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let session: SessionService;
  let client: HttpClient;
  let http: HttpTestingController;

  const logIn = () =>
    session.start({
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

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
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
});
