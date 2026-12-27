import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardLayout } from './dashboard-layout';

describe('DashboardLayout', () => {
  it('shows the navigation bar', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DashboardLayout);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('nav')?.textContent).toContain('Library');
  });
});
