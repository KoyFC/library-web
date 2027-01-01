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

A page has a route. A component is used with its tag inside a template. A layout wraps other pages with a `<router-outlet />`, and lives in `components/layout/`

- `pages/`: `account`, `admin`, `auth`, `catalog`, `home` and `loans`
- `components/`: `forms`, `items`, `loans`, `layout`, `shared` and `users`
- `routes/admin.routes.ts`: every `/admin` route

## Import aliases

`#app/*`, `#contexts/*` and `#environment` are defined in `imports` in `package.json`. Use them for imports from another folder, and `./` for files next to each other

## Done

- Register, log in and log out
- Keep the session alive: send the access token, renew it when it expires and load the current user
- Catalog of books and videogames with search, type and availability filters, sorting and pages, only for logged-in users
- A page for each item, to reserve it
- "My loans", to see what you have, cancel a reservation and report a return
- An admin panel, with its own menu and a summary of pending loans, items and users
- "Manage loans" for admins: hand over, reject, confirm returns, settle disputes and mark items as lost, with filters
- "Manage items" for admins: create, edit, hide, restore and delete items
- "Manage users" for admins: search, create and edit users, and give or remove the admin role
- Change your own password
- After logging in, the page you were trying to open
- Show API errors and successful log ins and sign ups in toasts, and reuse the same `TextInput` in every form

## Catalog

`/catalog` asks the API for one page of visible items (`GET /items?hidden=false`, also for admins). The API filters, sorts and paginates, and also says the total

- Filters, order, page and page size live in the URL, for example `/catalog?search=dune&type=book&sort=creator&order=desc&size=24&page=2`
- Pages have 12 items, or 6, 24 or 48. Changing a filter, the order or the size goes back to the first page. Page changes go in the browser history, filter changes don't
- The search looks at the title and the creator, ignoring case but not accents. It waits 300 ms after you stop typing
- A new query cancels the previous request, so an old answer never replaces a new one
- While the API answers, the page shows a preview made from what it already has, including the last 10 answers, and skeletons for what can still arrive (`catalog-preview.ts`)
- The page is loaded again when you come back to the tab. If that fails, the last list stays on screen
- The last answers are kept while the web is open (`catalog-cache.service.ts`), so going back to the catalog shows the list at once, at the same scroll position. They are dropped when the user changes, and after any action on a loan
- The whole card is a link to the item

## Admin panel

`/admin` groups Manage items, Manage loans and Manage users, with a menu on the side. Only admins see its link, and the API checks the role on every request

- The role is checked again every time you change page inside the panel (`canActivateChild` in `admin.routes.ts`)
- The overview counts reservations to hand over, returns and disputes, and overdue loans, like the "Show" filter of Manage loans. An overdue loan with a reported return or a dispute is in both counts. It loads every loan to count them
- It also shows how many items there are, in total and visible, and how many users
- If one of its requests fails, the whole overview offers to try again

## Manage items

`/admin/items` is only for admins. The web hides it, and the API checks the role on every request

- It lists visible and hidden items, 24 per page. The search, the "Show" filter and the page live in the URL, and the API filters
- "New item" and "Edit" use the same form
- Every change asks for a second click, or writing the title. Only one request is sent per item
- If creating gets no clear answer, the web says the item may exist, to not repeat it

### Total copies

Lost copies are already taken off the total, and the total can't be lower than the copies out (on loan or reserved). When saving, the web also sends the total it showed. If it changed meanwhile, nothing is saved: the form shows the new total and keeps what you wrote

### Deleting permanently

Only for hidden items, after writing the title. With copies out, the panel warns that reservations will be rejected, and only then sends `force`. The loans keep the title, with no link

## Manage users

`/admin/users` is only for admins. 24 users per page, filtered by the API

- The search and the page are not in the URL: names and emails would stay in the browser history
- New users are members. The password is written twice, because it is never shown
- "Edit" only sends the fields that changed, so an old page does not undo what another admin did
- Giving or removing the admin role asks to write the email. You can't change your own role
- An admin can't change the password of another user. Users can't be deleted

## Change password

`/account/password`, for any logged-in user. It asks for the current password, keeps you logged in and goes to the catalog. Your other devices are logged out, which can take up to 15 minutes

## Item page

`/catalog/dune-frank-herbert-<id>`. Only the id at the end is used to find the item, so the words can change without breaking links

- Coming from the catalog, the card sends its item with the link, so title and author show at once
- If that item is less than 30 seconds old, it is not asked again. If it is older, the copies wait for the API
- The item and your loans are loaded again when you come back to the tab

## Loans

A member reserves, an admin hands the item over, the member reports the return and an admin confirms it. The rules, and why, are in the [API README](https://github.com/KoyFC/library-api#reservations-and-returns)

- Every button asks for a second click, or for a reason. A double click does not confirm, and only one request is sent
- "Reserve" is disabled, with the reason, when you already have the item, you have an overdue loan, the item is hidden or there are no copies left. The web does not know the maximum number of loans or the waiting time, so the API reports them with a toast
- After an error, the data is asked for again
- "My loans" (`/loans`) shows reservations, overdue and active loans, what is waiting for an admin, and the history folded. The API decides what is overdue
- "Manage loans" (`/admin/loans`) is only for admins. The web hides it, and the API checks the role on every request. It loads every loan and filters them in the browser
- A loan of a deleted item keeps its title, with no link

## Session

The session is saved in `localStorage`, under `library.session`. The access token lasts 15 minutes. When the API answers 401, the web renews it with `/auth/refresh` and repeats the request once

- Each refresh token works only once, so every change to the saved session happens inside a lock shared by all tabs (`navigator.locks`)
- Only a 401 from `/auth/refresh` ends the session. A network failure keeps it
- `navigator.locks` needs HTTPS or `localhost`, so opening the web through a local network IP does not work

A visitor who opens a page that needs a session goes to the login, which remembers it in `returnUrl` and opens it afterwards. Only addresses of this web are accepted

## Errors

`errorsInterceptor` shows a toast when a request fails

- It goes before `authInterceptor` in `app.config.ts`, so it only sees errors that renewing the session did not fix
- Login and register show their errors in the form. Their URLs are in `SILENT_URLS`, together with `/auth/refresh`, whose failure is reported by the original request
- When the session has expired there is no toast, because the login page already says it
- An error that is already on screen is not shown twice
- The catalog also offers to try again when it has nothing to show

## Next steps

1. **Design**: restyle the web
2. **Deployment**: choose a host, serve `index.html` for every route and add the web URL to `CORS_ORIGINS`

Missing in the API: deleting users, recovering a forgotten password, editing your own name and email as a member, and a paginated list of loans
