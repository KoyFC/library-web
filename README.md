# library-web

Angular frontend for [library-api](https://github.com/KoyFC/library-api), a library that lends books and videogames

## Run it

```bash
npm install
npm start
```

Open `http://localhost:4200`

## API URL

The web uses the deployed API, `https://koyfc-library-api.vercel.app`, set in `apiUrl` in `src/environment.ts`. **Its data is real**

To use a local API, set `apiUrl` to `http://localhost:3000` and add `http://localhost:4200` to the API's `CORS_ORIGINS`

## Scripts

- `npm start`: development server
- `npm test`: unit tests with Vitest
- `npm run build`: production build in `dist/`

## Structure

- `src/contexts/`: one folder per topic, with `application` (use cases and services), `domain` (entities, DTOs, mappers) and `infrastructure` (repositories)
- `src/app/`: pages, components, routes, guards, interceptors and services

## Import aliases

`#app/*`, `#contexts/*` and `#environment` are defined in `imports` in `package.json`. Use them for imports from another folder, and `./` for files next to each other

## Done

- Register, log in and log out
- Keep the session alive: send the access token, renew it when it expires and load the current user
- Catalog of books and videogames with search, type and availability filters, sorting and pages, only for logged-in users
- Show API errors and successful log ins and sign ups in toasts, and reuse the same `TextInput` in every form

## Catalog

`/catalog` asks the API for one page of visible items (`GET /items?hidden=false`, also for admins). The API filters, sorts and paginates, and also says the total

- Filters, order, page and page size live in the URL, for example `/catalog?search=dune&type=book&sort=creator&order=desc&size=24&page=2`
- Pages have 12 items, or 6, 24 or 48. Changing a filter, the order or the size goes back to the first page. Page changes go in the browser history, filter changes don't
- The search looks at the title and the creator, ignoring case but not accents. It waits 300 ms after you stop typing
- A new query cancels the previous request, so an old answer never replaces a new one
- While the API answers, the page shows a preview made from what it already has, including the last 10 answers, and skeletons for what can still arrive (`catalog-preview.ts`)
- The page is loaded again when you come back to the tab. If that fails, the last list stays on screen

## Session

The session is saved in `localStorage`, under `library.session`. The access token lasts 15 minutes. When the API answers 401, the web renews it with `/auth/refresh` and repeats the request once

- Each refresh token works only once, so every change to the saved session happens inside a lock shared by all tabs (`navigator.locks`)
- Only a 401 from `/auth/refresh` ends the session. A network failure keeps it
- `navigator.locks` needs HTTPS or `localhost`, so opening the web through a local network IP does not work

## Errors

`errorsInterceptor` shows a toast when a request fails

- It goes before `authInterceptor` in `app.config.ts`, so it only sees errors that renewing the session did not fix
- Login and register show their errors in the form. Their URLs are in `SILENT_URLS`, together with `/auth/refresh`, whose failure is reported by the original request
- When the session has expired there is no toast, because the login page already says it
- An error that is already on screen is not shown twice
- The catalog also offers to try again when it has nothing to show

## Next steps

1. **Borrowing**: item page, borrow, my loans and return
2. **Admin**: create, edit, hide, restore and delete items
3. **Admin**: every loan, with filters
4. **Admin**: list, create and edit users
5. **Deployment**: choose a host, serve `index.html` for every route and add the web URL to `CORS_ORIGINS`

Missing in the API: deleting users, editing your own profile, and paginated lists for users and loans
