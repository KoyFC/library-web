import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { FakeSessionLock } from '#app/services/session-lock/session-lock.fake';
import { SessionLock } from '#app/services/session-lock/session-lock.service';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { Session } from '#contexts/auth/domain/entities/session.entity';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { LogoutUseCase } from './logout.usecase';
import { RenewSessionUseCase } from './renew-session.usecase';

describe('RenewSessionUseCase', () => {
  const url = `${environment.apiUrl}/auth/refresh`;
  const newTokens = { token: 'new-access', refresh_token: 'new-refresh' };
  const oldSession: Session = {
    token: 'access',
    refreshToken: 'refresh',
    user: {
      id: '1',
      email: 'ana@example.com',
      name: 'Ana',
      role: 'member',
      createdAt: new Date(),
    },
  };
  let useCase: RenewSessionUseCase;
  let session: SessionService;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  // Lets the code after an await run
  const nextRequest = () => new Promise((resolve) => setTimeout(resolve));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SessionLock, useClass: FakeSessionLock },
        { provide: AuthRepository, useClass: AuthHttpRepository },
      ],
    });
    useCase = TestBed.inject(RenewSessionUseCase);
    session = TestBed.inject(SessionService);
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    session.save(oldSession);
  });

  afterEach(() => http.verify());

  it('saves the new tokens and keeps the user', async () => {
    const done = useCase.execute(oldSession);
    await nextRequest();
    const request = http.expectOne(url);
    expect(request.request.body).toEqual({ refresh_token: 'refresh' });
    request.flush(newTokens);

    await expect(done).resolves.toBe('new-access');
    expect(session.currentSession()?.refreshToken).toBe('new-refresh');
    expect(session.user()?.name).toBe('Ana');
  });

  it('renews once for two calls at the same time', async () => {
    const first = useCase.execute(oldSession);
    const second = useCase.execute(oldSession);
    await nextRequest();
    http.expectOne(url).flush(newTokens);

    await expect(first).resolves.toBe('new-access');
    await expect(second).resolves.toBe('new-access');
  });

  it('uses the token another tab already saved', async () => {
    session.save({ ...oldSession, token: 'other-access' });

    await expect(useCase.execute(oldSession)).resolves.toBe('other-access');
    http.expectNone(url);
  });

  it('does not renew without a session or with another user', async () => {
    session.save({ ...oldSession, user: { ...oldSession.user, id: '2' } });
    await expect(useCase.execute(oldSession)).resolves.toBeUndefined();

    session.clear();
    await expect(useCase.execute(oldSession)).resolves.toBeUndefined();
    http.expectNone(url);
  });

  it('ends the session when the refresh token is rejected', async () => {
    const done = useCase.execute(oldSession);
    await nextRequest();
    http.expectOne(url).flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(done).resolves.toBeUndefined();
    expect(session.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/auth/login'], { queryParams: { expired: true } });
  });

  it('keeps the session when the network or the server fails', async () => {
    const offline = useCase.execute(oldSession);
    await nextRequest();
    http.expectOne(url).error(new ProgressEvent('error'));
    await expect(offline).rejects.toMatchObject({ status: 0 });

    const broken = useCase.execute(oldSession);
    await nextRequest();
    http.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });
    await expect(broken).rejects.toMatchObject({ status: 500 });

    expect(session.currentSession()?.refreshToken).toBe('refresh');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('stays logged out when logging out during a renewal', async () => {
    const renewal = useCase.execute(oldSession);
    const logout = TestBed.inject(LogoutUseCase).execute();
    await nextRequest();
    http.expectOne(url).flush(newTokens);
    await renewal;
    await nextRequest();
    const request = http.expectOne(`${environment.apiUrl}/auth/logout`);
    expect(request.request.body).toEqual({ refresh_token: 'new-refresh' });
    request.flush(null, { status: 204, statusText: 'No Content' });
    await logout;

    expect(session.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('library.session')).toBeNull();
  });
});
