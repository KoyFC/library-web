import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { DashboardLayout } from './dashboard-layout';

describe('DashboardLayout', () => {
  it('shows the navigation bar', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthRepository, useClass: AuthHttpRepository }],
    });
    const fixture = TestBed.createComponent(DashboardLayout);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('nav')?.textContent).toContain('Library');
  });
});
