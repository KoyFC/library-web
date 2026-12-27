import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from '#app/services/session/session.service';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { environment } from '#environment';
import { LogoutUseCase } from './logout.usecase';

describe('LogoutUseCase', () => {
  const url = `${environment.apiUrl}/auth/logout`;
  let useCase: LogoutUseCase;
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
    useCase = TestBed.inject(LogoutUseCase);
    session = TestBed.inject(SessionService);
    http = TestBed.inject(HttpTestingController);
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
  });

  afterEach(() => http.verify());

  it('forgets the session and tells the API', async () => {
    const done = useCase.execute();
    const request = http.expectOne(url);
    expect(request.request.body).toEqual({ refresh_token: 'refresh' });
    request.flush(null, { status: 204, statusText: 'No Content' });
    await done;

    expect(session.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('library.session')).toBeNull();
  });

  it('logs out here even if the API fails', async () => {
    const done = useCase.execute();
    http.expectOne(url).error(new ProgressEvent('error'));
    await done;

    expect(session.isAuthenticated()).toBe(false);
  });
});
