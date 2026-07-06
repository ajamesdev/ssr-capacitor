# {{name}}

TanStack Start on the web (server-side rendered), the same codebase on
iOS/Android through [Capacitor](https://capacitorjs.com). Scaffolded with
[create-ssr-capacitor](https://github.com/arranhocking/ssr-capacitor).

## Commands

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | dev server at localhost:3000                       |
| `npm run build`        | production **web** build (SSR)                     |
| `npm run start`        | serve the web build                                |
| `npm run build:mobile` | SPA-mode **mobile** bundle                         |
| `npm run sync`         | mobile build + `cap sync` into the native projects |
| `npm run android`      | sync + open Android Studio                         |
| `npm run ios`          | sync + open Xcode                                  |

## How the dual build works

`vite.config.ts` flips the Start plugin into SPA mode when `CAPACITOR_BUILD`
is set:

- **Web** builds keep SSR (and server functions).
- **Mobile** builds emit a client-only SPA bundle that Capacitor packages into
  the native app (see `webDir` in `capacitor.config.ts`).

Server functions and server routes don't exist inside the native shell — call
a deployed API from screens that need to work on device.

> `src/routeTree.gen.ts` is generated on the first `dev`/`build` run; editor
> errors before that are expected.

## First native build

```sh
npm run build:mobile
npx cap add android   # and/or: npx cap add ios
npm run android       # or: npm run ios
```

The generated `android/` and `ios/` directories are real native projects —
commit them and tweak them as needed.
