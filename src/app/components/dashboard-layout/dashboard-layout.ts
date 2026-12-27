import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { SessionService } from '#app/services/session/session.service';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout {
  protected readonly session = inject(SessionService);
}
