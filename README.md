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

## Next steps

1. **Keep the session alive**: interceptor for the access token, renew it with `/auth/refresh` when it expires (15 minutes), one renewal at a time across tabs (`navigator.locks`), and load the user from `/users/me`
2. **Errors and forms**: errors interceptor, toasts and a reusable `TextInput`, as in the class project
3. **Catalog**: list with search, type and availability filters, only for logged-in users
4. **Borrowing**: item page, borrow, my loans and return
5. **Admin**: create, edit, hide, restore and delete items
6. **Admin**: every loan, with filters
7. **Admin**: list, create and edit users
8. **Deployment**: choose a host, serve `index.html` for every route and add the web URL to `CORS_ORIGINS`

Missing in the API: deleting users, editing your own profile and paginated lists
