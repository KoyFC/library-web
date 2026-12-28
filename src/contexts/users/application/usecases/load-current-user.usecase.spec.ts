import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FakeSessionLock } from '#app/services/session-lock/session-lock.fake';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { UserHttpRepository } from '#contexts/users/infrastructure/user.http.repository';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';
import { LoadCurrentUserUseCase } from './load-current-user.usecase';

describe('LoadCurrentUserUseCase', () => {
  const url = `${environment.apiUrl}/users/me`;
  const answer = {
    id: '1',
    email: 'ana@example.com',
    name: 'Ana Maria',
    role: 'admin',
    created_at: '2026-01-01T00:00:00.000Z',
  };
  let useCase: LoadCurrentUserUseCase;
  let session: SessionService;
  let http: HttpTestingController;

  const logIn = (token = 'access') =>
    session.save({
      token,
      refreshToken: `refresh-${token}`,
      user: {
        id: '1',
        email: 'ana@example.com',
        name: 'Ana',
        role: 'member',
        createdAt: new Date(),
      },
    });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SessionLock, useClass: FakeSessionLock },
        { provide: UserRepository, useClass: UserHttpRepository },
      ],
    });
    useCase = TestBed.inject(LoadCurrentUserUseCase);
    session = TestBed.inject(SessionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates the saved user', async () => {
    logIn();
    const done = useCase.execute();
    http.expectOne(url).flush(answer);
    await done;

    expect(session.user()?.name).toBe('Ana Maria');
    expect(session.user()?.role).toBe('admin');
    expect(localStorage.getItem('library.session')).toContain('Ana Maria');
  });

  it('does not call the API without a session', async () => {
    await useCase.execute();

    http.expectNone(url);
  });

  it('keeps the saved user when the API fails', async () => {
    logIn();
    const done = useCase.execute();
    http.expectOne(url).error(new ProgressEvent('error'));
    await done;

    expect(session.user()?.name).toBe('Ana');
  });

  it('does not overwrite tokens saved while waiting', async () => {
    logIn('old');
    const done = useCase.execute();
    logIn('new');
    http.expectOne(url).flush(answer);
    await done;

    expect(session.currentSession()?.token).toBe('new');
    expect(session.currentSession()?.refreshToken).toBe('refresh-new');
  });

  it('does not bring back a session removed while waiting', async () => {
    logIn();
    const done = useCase.execute();
    session.clear();
    http.expectOne(url).flush(answer);
    await done;

    expect(session.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('library.session')).toBeNull();
  });
});
