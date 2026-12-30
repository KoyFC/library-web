import { computed, inject, Service, signal } from '@angular/core';
import { Session } from '#contexts/auth/domain/entities/session.entity';
import { SessionMapper } from '#contexts/auth/domain/mappers/session.mapper';
import {
  LocalStorageKeys,
  LocalStorageService,
} from '#app/services/local-storage/local-storage.service';

@Service()
export class SessionService {
  private readonly storage = inject(LocalStorageService);
  private readonly mapper = new SessionMapper();
  // Starts with what was saved, so reloading keeps you logged in
  private readonly session = signal(this.read());

  readonly currentSession = this.session.asReadonly();
  readonly user = computed(() => this.session()?.user);
  readonly isAuthenticated = computed(() => !!this.session());
  // Only to show or hide things, the API checks the role again
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  constructor() {
    // Fires when another tab logs in or out
    window.addEventListener('storage', () => this.session.set(this.read()));
  }

  clear(): void {
    this.storage.removeItem(LocalStorageKeys.SESSION);
    this.session.set(undefined);
  }

  save(session: Session): void {
    // One key for everything, so other tabs never read half a session
    this.storage.setItem(LocalStorageKeys.SESSION, JSON.stringify(this.mapper.toDTO(session)));
    this.session.set(session);
  }

  // Other tabs may have changed it, so read it again
  reload(): Session | undefined {
    this.session.set(this.read());
    return this.session();
  }

  private read(): Session | undefined {
    const saved = this.storage.getItem(LocalStorageKeys.SESSION);
    if (!saved) return undefined;

    try {
      return this.mapper.toEntity(JSON.parse(saved));
    } catch {
      return undefined;
    }
  }
}
