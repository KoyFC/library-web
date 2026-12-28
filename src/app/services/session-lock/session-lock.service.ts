import { Service } from '@angular/core';

@Service()
export class SessionLock {
  // One task at a time, across every tab
  // Never call run inside run, it would wait forever
  run<T>(task: () => Promise<T>): Promise<T> {
    return navigator.locks.request('library.session', task);
  }
}
