import { Component, input, output, signal } from '@angular/core';

// Asks to click a second time before doing something
@Component({
  selector: 'app-confirm-button',
  styleUrl: './confirm-button.css',
  templateUrl: './confirm-button.html',
})
export class ConfirmButton {
  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly confirmed = output<void>();

  protected readonly asking = signal(false);

  protected handleClick(event: MouseEvent): void {
    // The second click of a double click must not confirm
    if (event.detail > 1) return;

    if (!this.asking()) {
      this.asking.set(true);
      return;
    }
    this.asking.set(false);
    this.confirmed.emit();
  }
}
