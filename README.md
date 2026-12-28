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
- `src/app/`: pages, components, routes, guards and services

## Import aliases

`#app/*`, `#contexts/*` and `#environment` are defined in `imports` in `package.json`. Use them for imports from another folder, and `./` for files next to each other

## Done

- Register, log in and log out
- Keep the session alive: send the access token, renew it when it expires and load the current user

## Session

The session is saved in `localStorage`, under `library.session`. The access token lasts 15 minutes. When the API answers 401, the web renews it with `/auth/refresh` and repeats the request once

- Each refresh token works only once, so every change to the saved session happens inside a lock shared by all tabs (`navigator.locks`)
- Only a 401 from `/auth/refresh` ends the session. A network failure keeps it
- `navigator.locks` needs HTTPS or `localhost`, so opening the web through a local network IP does not work

## Next steps

1. **Errors and forms**: errors interceptor, toasts and a reusable `TextInput`, as in the class project
2. **Catalog**: list with search, type and availability filters, only for logged-in users
3. **Borrowing**: item page, borrow, my loans and return
4. **Admin**: create, edit, hide, restore and delete items
5. **Admin**: every loan, with filters
6. **Admin**: list, create and edit users
7. **Deployment**: choose a host, serve `index.html` for every route and add the web URL to `CORS_ORIGINS`

Missing in the API: deleting users, editing your own profile and paginated lists
