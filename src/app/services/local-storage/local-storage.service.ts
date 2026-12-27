import { Service } from '@angular/core';

export enum LocalStorageKeys {
  SESSION = 'library.session',
}

@Service()
export class LocalStorageService {
  setItem(key: LocalStorageKeys, value: string): void {
    localStorage.setItem(key, value);
  }

  getItem(key: LocalStorageKeys): string | null {
    return localStorage.getItem(key);
  }

  removeItem(key: LocalStorageKeys): void {
    localStorage.removeItem(key);
  }
}
