import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { authInterceptor } from '#app/interceptors/auth.interceptor';
import { errorsInterceptor } from '#app/interceptors/errors.interceptor';
import { AuthHttpRepository } from '#contexts/auth/infrastructure/auth.http.repository';
import { AuthRepository } from '#contexts/auth/infrastructure/auth.repository.contract';
import { ItemHttpRepository } from '#contexts/items/infrastructure/item.http.repository';
import { ItemRepository } from '#contexts/items/infrastructure/item.repository.contract';
import { LoanHttpRepository } from '#contexts/loans/infrastructure/loan.http.repository';
import { LoanRepository } from '#contexts/loans/infrastructure/loan.repository.contract';
import { LoadCurrentUserUseCase } from '#contexts/users/application/usecases/load-current-user.usecase';
import { UserHttpRepository } from '#contexts/users/infrastructure/user.http.repository';
import { UserRepository } from '#contexts/users/infrastructure/user.repository.contract';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Route params like :id arrive as component inputs
    provideRouter(
      routes,
      withComponentInputBinding(),
      // New pages start at the top, and going back returns to where you were
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    // The first one sees errors last, after authInterceptor has tried to renew the session
    provideHttpClient(withInterceptors([errorsInterceptor, authInterceptor])),
    { provide: AuthRepository, useClass: AuthHttpRepository },
    { provide: UserRepository, useClass: UserHttpRepository },
    { provide: ItemRepository, useClass: ItemHttpRepository },
    { provide: LoanRepository, useClass: LoanHttpRepository },
    // Returns nothing, so the page does not wait for the API
    provideAppInitializer(() => {
      inject(LoadCurrentUserUseCase).execute();
    }),
  ],
};
