import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SessionService } from '#app/services/session/session.service';
import { environment } from '#environment';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { LoadCurrentUserUseCase } from '#contexts/users/application/usecases/load-current-user.usecase';
import { UserHttpRepository } from '#contexts/users/infrastructure/user.http.repository';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';
import { DashboardLayout } from './dashboard-layout';

describe('DashboardLayout', () => {
  const url = `${environment.apiUrl}/users/me`;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthRepository, useClass: AuthHttpRepository },
        { provide: UserRepository, useClass: UserHttpRepository },
      ],
    });
  });

  // Starts loading the user of a saved session
  const startLoading = () => {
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
    const fixture = TestBed.createComponent(DashboardLayout);
    const done = TestBed.inject(LoadCurrentUserUseCase).execute();
    fixture.detectChanges();

    return {
      fixture,
      done,
      nav: fixture.nativeElement.querySelector('nav') as HTMLElement,
      request: TestBed.inject(HttpTestingController).expectOne(url),
    };
  };

  it('shows the navigation bar', async () => {
    const fixture = TestBed.createComponent(DashboardLayout);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('nav')?.textContent).toContain('Library');
  });

  it('shows a skeleton instead of the name while loading', async () => {
    const { fixture, done, nav, request } = startLoading();

    expect(nav.querySelector('app-skeleton')).not.toBeNull();
    expect(nav.textContent).not.toContain('Ana');

    request.flush({
      id: '1',
      email: 'ana@example.com',
      name: 'Ana Maria',
      role: 'member',
      created_at: '2026-01-01T00:00:00.000Z',
    });
    await done;
    await fixture.whenStable();

    expect(nav.querySelector('app-skeleton')).toBeNull();
    expect(nav.textContent).toContain('Ana Maria');
  });

  it('shows the saved name when loading fails', async () => {
    const { fixture, done, nav, request } = startLoading();

    request.error(new ProgressEvent('error'));
    await done;
    await fixture.whenStable();

    expect(nav.querySelector('app-skeleton')).toBeNull();
    expect(nav.textContent).toContain('Ana');
  });
});
