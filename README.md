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

## Build and test

```bash
npm run build
npm test
```

The production build goes to `dist/`

How the code is organized, what the web does and why is in [docs/DESIGN.md](docs/DESIGN.md)

## Next steps

1. **Design**: restyle the web
2. **Deployment**: choose a host, serve `index.html` for every route and add the web URL to `CORS_ORIGINS`

Missing in the API: deleting users, recovering a forgotten password, editing your own name and email as a member, and a paginated list of loans
