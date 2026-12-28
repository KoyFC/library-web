import { Service } from '@angular/core';
import { SessionLock } from './session-lock.service';

// Only for tests, jsdom has no navigator.locks
@Service()
export class FakeSessionLock extends SessionLock {
  private last: Promise<void> = Promise.resolve();

  override async run<T>(task: () => Promise<T>): Promise<T> {
    const previous = this.last;
    let release = () => {};
    this.last = new Promise<void>((resolve) => (release = resolve));

    await previous;
    try {
      return await task();
    } finally {
      release();
    }
  }
}
