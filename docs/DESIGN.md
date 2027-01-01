# Design decisions

Only what is not obvious from using the web or reading the code. To run it, see the [README](../README.md)

## Code

- `src/contexts/`: one folder per topic, with `application`, `domain` and `infrastructure`. `src/app/`: everything Angular shows or needs
- A page has a route. A component is used with its tag. A layout wraps pages with a `<router-outlet />`, and lives in `components/layout/`
- `#app/*`, `#contexts/*` and `#environment` are for imports from another folder, and `./` for files next to each other

## Permissions

Hiding links and buttons is only for comfort: the API checks the role on every request. In the admin panel, `canActivateChild` checks it again on every page change

## Catalog

- Filters, order, page and page size live in the URL. Page changes go in the browser history, filter changes don't
- The search ignores case but not accents
- A new query cancels the previous request, so an old answer never replaces a new one
- While the API answers, a preview is made from what the web already has, including the last 10 answers (`catalog-preview.ts`)
- Those answers are dropped when the user changes, and after any action on a loan

## Item page

- Only the id at the end of the URL finds the item, so the words can change without breaking links
- The catalog card sends its item with the link. If it is less than 30 seconds old, it is not asked again

## Admin

- The overview loads every loan to count them, like Manage loans, which filters them in the browser. An overdue loan with a reported return or a dispute is in two counts
- When saving an item, the web also sends the total of copies it showed. If it changed meanwhile, nothing is saved
- Deleting permanently sends `force` only after warning that reservations will be rejected
- If creating something gets no clear answer, the web says it may exist, to not repeat it
- The user search is not in the URL: names and emails would stay in the browser history
- Editing a user only sends the fields that changed, so an old page does not undo what another admin did

## Loans

The web can't know who is telling the truth. It records who did what and when, so a person can decide. The full rules are in the [API README](https://github.com/KoyFC/library-api#reservations-and-returns)

**Why a reservation first**

- A physical item does not change hands because someone presses a button, so the loan starts when an admin hands it over
- The copy is set aside, so the member is sure to get it. It expires after 1 day, so copies are not blocked for long
- After cancelling or letting it expire, reserving the same item again means waiting longer each time, so nobody keeps a copy reserved forever
- Rejecting needs a reason, which the member sees, so it leaves a trace
- The member can say they didn't get the item, so a wrong hand-over can be disputed

**Why a return needs both sides**

- The member reports it, so they can show they returned it and don't become overdue
- The copy comes back only when an admin confirms, because the member could be lying
- An admin can't ignore or delete a report: they confirm it, or answer "not received" with a reason
- Nothing is confirmed by time alone: otherwise reporting and waiting would be enough to keep the item
- While it is being answered, lateness is frozen: the admin's delay is not the member's fault
- A dispute or a lost item is reviewed by another admin when there is one, as a second opinion

- The web does not know the maximum number of loans or the waiting time, so the API reports them with a toast

## Session

- Each refresh token works only once, so every change to the saved session happens inside a lock shared by all tabs (`navigator.locks`)
- `navigator.locks` needs HTTPS or `localhost`, so opening the web through a local network IP does not work
- Only a 401 from `/auth/refresh` ends the session. A network failure keeps it
- `returnUrl` only accepts addresses of this web

## Errors

- `errorsInterceptor` goes before `authInterceptor` in `app.config.ts`, so it only sees errors that renewing the session did not fix
- The URLs in `SILENT_URLS` have no toast: their errors are shown in the form or reported by the original request

## Look

- The content that replaces a skeleton fades in (`.fade-in` in `styles.css`). Fixed texts don't wait or fade, and skeletons don't fade out
- The height of the top menu is `--header-height` in `styles.css`. The admin menu stays right under it
