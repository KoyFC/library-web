import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AuthHttpRepository } from '../contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '../contexts/auth/infrastructure/auth.repository.contract';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: AuthRepository, useClass: AuthHttpRepository },
  ],
};
