import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '#environment';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const url = `${environment.apiUrl}/auth/login`;
  const credentials = { email: 'ana@example.com', password: 'password123' };
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthRepository, useClass: AuthHttpRepository },
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('turns the API answer into a session', async () => {
    const done = service.login(credentials);
    http.expectOne(url).flush({
      token: 'access',
      refresh_token: 'refresh',
      user: {
        id: '1',
        email: 'ana@example.com',
        name: 'Ana',
        role: 'member',
        created_at: '2026-01-01T00:00:00.000Z',
      },
    });

    const session = await done;

    expect(session.refreshToken).toBe('refresh');
    expect(session.user.createdAt).toBeInstanceOf(Date);
  });

  it('keeps the message of the API', async () => {
    const done = service.login(credentials);
    http
      .expectOne(url)
      .flush({ message: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });

    await expect(done).rejects.toMatchObject({ status: 401, message: 'Invalid email or password' });
  });
});
