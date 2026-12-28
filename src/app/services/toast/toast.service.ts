import { Service, signal } from '@angular/core';

export type ToastType = 'error' | 'success';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

const TOAST_DURATION_MS = 5000;

@Service()
export class ToastService {
  private readonly toastList = signal<Toast[]>([]);
  private nextToastId = 1;

  readonly toasts = this.toastList.asReadonly();

  showError(message: string): void {
    // Several requests can fail for the same reason
    const isOnScreen = this.toastList().some(
      (toast) => toast.type === 'error' && toast.message === message,
    );
    if (!isOnScreen) this.showToast('error', message);
  }

  showSuccess(message: string): void {
    this.showToast('success', message);
  }

  dismissToast(id: number): void {
    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  private showToast(type: ToastType, message: string): void {
    const toast: Toast = { id: this.nextToastId++, type, message };
    // A new array, so the signal notices the change
    this.toastList.update((toasts) => [...toasts, toast]);
    setTimeout(() => this.dismissToast(toast.id), TOAST_DURATION_MS);
  }
}
