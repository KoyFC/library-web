import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { SessionService } from '#app/services/session/session.service';
import { LogoutUseCase } from '#contexts/auth/application/usecases/logout.usecase';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout {
  private readonly router = inject(Router);
  private readonly logoutUseCase = inject(LogoutUseCase);
  protected readonly session = inject(SessionService);

  protected async handleLogout(): Promise<void> {
    await this.logoutUseCase.execute();
    await this.router.navigate(['/auth/login']);
  }
}
