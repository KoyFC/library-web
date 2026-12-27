import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { environment } from '#environment';
import { RegisterUseCase } from './register.usecase';

describe('RegisterUseCase', () => {
  const url = `${environment.apiUrl}/auth`;
  const newUser = { name: 'Ana', email: 'ana@example.com', password: 'password123' };
  const user = {
    id: '1',
    email: 'ana@example.com',
    name: 'Ana',
    role: 'member',
    created_at: '2026-01-01T00:00:00.000Z',
  };
  let useCase: RegisterUseCase;
  let http: HttpTestingController;

  // Lets the code after an await run
  const nextRequest = () => new Promise((resolve) => setTimeout(resolve));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthRepository, useClass: AuthHttpRepository },
      ],
    });
    useCase = TestBed.inject(RegisterUseCase);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('logs in right after registering', async () => {
    const done = useCase.execute(newUser);
    http.expectOne(`${url}/register`).flush(user);
    await nextRequest();
    http.expectOne(`${url}/login`).flush({ token: 'access', refresh_token: 'refresh', user });

    await expect(done).resolves.toBe(true);
  });

  it('returns false when only the login fails', async () => {
    const done = useCase.execute(newUser);
    http.expectOne(`${url}/register`).flush(user);
    await nextRequest();
    http.expectOne(`${url}/login`).flush(null, { status: 500, statusText: 'Server Error' });

    await expect(done).resolves.toBe(false);
  });

  it('does not log in when the email is taken', async () => {
    const done = useCase.execute(newUser);
    http
      .expectOne(`${url}/register`)
      .flush({ message: 'Email is already registered' }, { status: 409, statusText: 'Conflict' });

    await expect(done).rejects.toMatchObject({ message: 'Email is already registered' });
  });
});
