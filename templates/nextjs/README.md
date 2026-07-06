# {{name}}

Next.js on the web (server-side rendered), the same codebase on iOS/Android
through [Capacitor](https://capacitorjs.com). Scaffolded with
[create-ssr-capacitor](https://github.com/arranhocking/ssr-capacitor).

## Commands

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | dev server at localhost:3000                       |
| `npm run build`        | production **web** build (full SSR)                |
| `npm run start`        | serve the web build                                |
| `npm run build:mobile` | static **mobile** export to `out/`                 |
| `npm run sync`         | mobile build + `cap sync` into the native projects |
| `npm run android`      | sync + open Android Studio                         |
| `npm run ios`          | sync + open Xcode                                  |

## How the dual build works

`next.config.mjs` switches on `CAPACITOR_BUILD`:

- **Web** builds keep full SSR — server components, route handlers, the lot.
- **Mobile** builds set `output: "export"`, producing a static site in `out/`
  that Capacitor bundles into the native app (see `capacitor.config.ts`).

Static export has [known constraints](https://nextjs.org/docs/app/building-your-application/deploying/static-exports):
no route handlers with dynamic behaviour, no server actions at runtime, and
dynamic routes need `generateStaticParams`. Keep mobile-reachable routes
export-friendly, or point native screens at a deployed API.

## First native build

```sh
npm run build:mobile
npx cap add android   # and/or: npx cap add ios
npm run android       # or: npm run ios
```

The generated `android/` and `ios/` directories are real native projects —
commit them and tweak them as needed.
