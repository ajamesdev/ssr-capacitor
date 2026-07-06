# {{name}}

SvelteKit on the web (server-side rendered), the same codebase on iOS/Android
through [Capacitor](https://capacitorjs.com). Scaffolded with
[create-ssr-capacitor](https://github.com/arranhocking/ssr-capacitor).

## Commands

| Command                | What it does                                        |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | dev server at localhost:5173                        |
| `npm run build`        | production **web** build (SSR, adapter-auto)        |
| `npm run preview`      | preview the web build                               |
| `npm run build:mobile` | static **mobile** bundle (adapter-static)           |
| `npm run sync`         | mobile build + `cap sync` into the native projects  |
| `npm run android`      | sync + open Android Studio                          |
| `npm run ios`          | sync + open Xcode                                   |

## How the dual build works

`svelte.config.js` picks the adapter based on `CAPACITOR_BUILD`:

- **Web** builds use `adapter-auto` and keep full SSR.
- **Mobile** builds use `adapter-static` with an `index.html` fallback, and
  `src/routes/+layout.ts` turns SSR off — the app runs as an SPA inside the
  native webview. Capacitor bundles the `build/` directory (see
  `capacitor.config.ts`).

Anything server-only (form actions, `+page.server.ts` loads, API routes) won't
exist inside the native app — keep mobile-reachable routes client-friendly, or
point them at a deployed API.

## First native build

```sh
npm run build:mobile
npx cap add android   # and/or: npx cap add ios
npm run android       # or: npm run ios
```

The generated `android/` and `ios/` directories are real native projects —
commit them and tweak them as needed.
