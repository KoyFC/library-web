import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from '../../../../app/services/session/session.service';
import { environment } from '../../../../environment';
import { AuthHttpRepository } from '../../infrastructure/auth.http.repository';
import { AuthRepository } from '../../infrastructure/auth.repository.contract';
import { LoginUseCase } from './login.usecase';

describe('LoginUseCase', () => {
  const url = `${environment.apiUrl}/auth/login`;
  const credentials = { email: 'ana@example.com', password: 'password123' };
  let useCase: LoginUseCase;
  let session: SessionService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthRepository, useClass: AuthHttpRepository },
      ],
    });
    useCase = TestBed.inject(LoginUseCase);
    session = TestBed.inject(SessionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('saves the session after logging in', async () => {
    const done = useCase.execute(credentials);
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
    await done;

    expect(session.user()?.name).toBe('Ana');
    expect(localStorage.getItem('library.session')).toContain('refresh_token');
  });

  it('saves nothing when the password is wrong', async () => {
    const done = useCase.execute(credentials);
    http
      .expectOne(url)
      .flush({ message: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });

    await expect(done).rejects.toMatchObject({ status: 401 });
    expect(session.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('library.session')).toBeNull();
  });
});
