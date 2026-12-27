# ANIMEVERSE

An interactive, single-page anime story built with Next.js, React, TypeScript, and Motion. The site includes original character and world illustrations, brush-lettered title art, and a synthesized score. No external assets are requested at runtime.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Sound starts off, and the site follows your reduced-motion preference.

## Verify

```sh
npm run build
npx playwright install chromium --only-shell
npm run e2e
```

For a production preview, run `npm start` after building.
