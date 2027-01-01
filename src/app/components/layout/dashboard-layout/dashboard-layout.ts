import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Skeleton } from '#app/components/shared/skeleton/skeleton';
import { SessionService } from '#app/services/session/session.service';
import { LogoutUseCase } from '#contexts/auth/application/usecases/logout.usecase';
import { LoadCurrentUserUseCase } from '#contexts/users/application/usecases/load-current-user.usecase';

@Component({
  imports: [RouterOutlet, RouterLink, Skeleton],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html'
})
export class DashboardLayout {
  private readonly router = inject(Router);
  private readonly logoutUseCase = inject(LogoutUseCase);
  protected readonly session = inject(SessionService);
  protected readonly loadingUser = inject(LoadCurrentUserUseCase).loadingUser;

  protected async handleLogout(): Promise<void> {
    await this.logoutUseCase.execute();
    await this.router.navigate(['/auth/login']);
  }
}
