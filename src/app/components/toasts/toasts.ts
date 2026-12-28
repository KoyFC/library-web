import { Component, inject } from '@angular/core';
import { ToastService } from '#app/services/toast/toast.service';

@Component({
  selector: 'app-toasts',
  styleUrl: './toasts.css',
  templateUrl: './toasts.html',
})
export class Toasts {
  protected readonly toastService = inject(ToastService);
}
