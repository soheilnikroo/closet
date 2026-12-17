# Closet · کمدمن

Closet builds outfits from clothes you own. Try a sample wardrobe, swap pieces, save looks to collections and log what you wear.

## Run locally

Use Node 24 and pnpm 10. Run as a regular user on macOS or Linux. The mock commands start PostgreSQL on loopback, run migrations, and configure local providers. No Docker, account, API key or .env file is required.

```sh
nvm use
pnpm install --frozen-lockfile --fetch-timeout=300000
pnpm preview:mock
```

Open [Closet](http://127.0.0.1:4173) and choose **Get started** to create a local profile. Choose styles, pick a city and add clothing. You can skip any of these steps. **Like** saves your first outfit to Favourites. In **You**, edit your name, preferences or sign out. **Sign in** lists this browser’s profiles and the guest closet. Selecting an unfinished profile resumes setup. After reloading an unconfirmed photo, select the file again.

For a quick preview, **Try a ready-made closet** adds 12 sample pieces to the guest wardrobe and selects Tehran if no city is set. Existing active samples are reused.

| Command             | What it runs                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `pnpm preview:mock` | Compiled API and built web app with service worker on port 4173                                                         |
| `pnpm dev:mock`     | Live development server on port 5173                                                                                    |
| `pnpm check:mock`   | Format, lint, types, unit and integration tests, unused code checks, builds and browser tests with a temporary database |

Stop the preview with Ctrl+C before starting development or rebuilding. Development and preview share the local account, database and uploads in `.data/mock` on API port 18080 and database port 55432. Checks use separate ports 5174, 18081 and 55433 and discard test data on exit. On macOS checks use installed Google Chrome if available. Otherwise install Chromium with `pnpm --filter @closet/web exec playwright install chromium`.

### Try the flow

1. On **Today**, swipe right to **Like** a look and save it to Favourites, or left to **Dislike** it. Short drags cancel. Tap a garment to inspect its photo and details. Choose **Swap this piece** to replace it, then **Undo** to put it back. Tap the background or the three dots to pick an occasion, preview a look or choose a collection. The top corner menu opens the other pages while swiping.
2. Select **Wear**. The rolling seven-day goal counts up to six different pieces, capped at your closet size. Wearing a piece twice counts once.
3. In **Closet**, choose **Add clothing** and **Add it myself**. Pick a type and colour, then review the name. You can attach a photo, choose or type a brand, or expand optional details. Open any garment and select **Edit piece** to update its photo. Search by multiple words or combine type, colour, season and brand in **Filters**.
4. In **Saved**, select **Create outfit**. Pick two to six pieces, one per category. A one-piece or matching set replaces both a top and a bottom. A second choice in the same category replaces the first. Name the outfit and save it in an existing or new collection. Reload to check the saved outfit.
5. In **Discover**, open a look and expand **Shop details** for a sample listing. Select **Use mine** to replace a shop piece with a similar garment and see the remaining total. Sample prices are fictional and shown in toman. With live shopping enabled, **Shop similar pieces** shows related listings and the shop’s reported prices for individual variants.
6. Choose **Women’s**, **Men’s** or **All** during setup or in **You → What feels like you?**. The picker includes unisex clothing in either selection. Switching categories while adding or editing a garment only changes that picker. Existing clothes stay visible. Search in English or Persian, or browse by group. Try searching for `مانتو` or `T-shirt`.
7. Cards show one or two specific seasons, then fall back to the brand or category if it adds information. Colour remains searchable. A dress or suit plus shoes is enough for a daily outfit. Underwear, sleepwear and swimwear stay out of automatic daily suggestions.

Mock weather and photo detections are simulated. Review the selected pieces before saving. The mannequin illustrates colours and silhouette only. Mock shopping uses sample ideas and skips live offers. Cached screens may be readable offline, but changes and new suggestions require the API.

### Expo for iOS and Android

Start `pnpm preview:mock` first. Once the API is ready, run this from the repository root in a second terminal.

```sh
pnpm --filter @closet/native dev:mock
```

For a custom development build, use `pnpm dev:native` with the settings from `apps/native/.env.example`. Open an iOS simulator with **i** or Android emulator with **a** in Metro. The local API defaults to `http://127.0.0.1:18080` on iOS and `http://10.0.2.2:18080` in the Android emulator. A physical phone needs a reachable API. Keep the unauthenticated mock API on loopback. Use a secured staging API on a device.

The Expo app supports local profiles, setup, outfit swipes, garment details, camera and gallery, wardrobe editing, manual outfits, Saved, Discover and profile preferences. Use the web app for the stylist, assisted photo detection and try-on preview. Both clients use the same server, request validation, account-scoped cache rules, search, outfit selection, product suggestions and translations. The web app remains the installable browser client. The Expo browser export is for checking the mobile UI.

**Offline check** — Open a closet, inspect a photo and visit Saved while connected. Disconnect, reopen the same profile and inspect the same garment. Previously loaded data can be read offline. Reconnect before making changes or requesting new suggestions. Cached API responses expire after 30 days and are limited to 100 per account. The PWA caches up to 40 previously opened garment photos of at most 2 MiB each. Native uses SQLite for data and Expo Image for photos. OS storage pressure can evict images.

| Command                               | Coverage                                                                                                                            |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check:all`                      | Temporary Postgres, migrations, quality checks, API and web builds, PWA offline reload, Expo browser export and Playwright journeys |
| `pnpm check:native`                   | Expo dependency alignment, TypeScript, Metro exports for Android, iOS and web                                                       |
| `pnpm build:all`                      | Shared, server, web and Expo exports                                                                                                |
| `pnpm --filter @closet/web pwa:audit` | Check the production service worker, fonts, icons and JS budgets after `pnpm build`                                                 |

For live native testing, use a development build with Clerk native components. Set the public API origin and publishable key as described in `apps/native/.env.example`. Never bundle secret keys. Metro exports contain JS and assets. Use signed platform builds to test permissions, interrupted camera capture, gallery cancellation, local persistence across restarts, VoiceOver or TalkBack, sign-in and sign-out on devices before a release.

### Native navigation and builds

Expo Router maps `src/app` to Today, Closet, Discover, Saved and Profile. Route modules point to screens in `src/features`. The root layout keeps the signed-in workspace, query cache and filters alive during navigation. In a native build, open `closet://closet`, `closet://discover`, `closet://saved`, `closet://profile` or `closet://today`. Use the Expo Go development URL followed by `/--/closet` to test a link locally.

The build profiles live in `apps/native/eas.json`. Run EAS commands from `apps/native` after linking an Expo project. The development profile installs a development client for local mock testing. Preview uses internal distribution and Clerk staging credentials. Production uses a live Clerk key and remote build numbers. Configure `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` in the appropriate EAS environment. Preview and production require HTTPS and reject mock auth. Confirm the iOS and Android identifiers before signing.

For the native smoke test, open an English mock session at the welcome screen on a test device. Run `pnpm --filter @closet/native test:device` with Maestro installed. For Expo Go on Android, run `maestro test -e APP_ID=host.exp.exponent apps/native/.maestro/closet.yaml` from the root. The test creates a sample closet, swipes both ways, inspects a garment, opens the add flow, checks Favourites and signs out. It leaves the local sample profile available for inspection.

### Before deployment

Keep mock auth local. Local profiles have separate wardrobes but provide no access control. This browser stores profile names and IDs. Clearing site data removes those shortcuts. The guest closet is shared. The mock preview builds the frontend in `apps/web/build/mock/client` and runs the compiled API with local providers. It does not enable production authentication. For a release, configure both auth providers as Clerk, supply matching keys, set the API origin and database explicitly, and run `pnpm build` without mock flags. Deploy `apps/web/build/client` and run the API with `NODE_ENV=production`. Production rejects mock auth and placeholder keys. Verify sign-in, storage, live providers and HTTPS in your own staging environment.

## Stack

- **Web:** React 19 + React Router v8 Framework Mode (`ssr: false` CSR) + Vite 8 + Tailwind CSS v4 + MD3 green design system
- **Mobile:** Expo SDK 58 + React Native + SQLite + Clerk
- **API:** Fastify 5 + Drizzle + PostgreSQL
- **Language:** TypeScript 7 (catalog-pinned across the monorepo)
- **Auth:** Clerk (CSR `@clerk/clerk-react` + `@clerk/fastify`)
- **i18n:** `en-GB` / `fa-IR` with RTL
- **Packages:** `@closet/shared` Zod contracts

## Tooling

| Tool                             | Role                                                 |
| -------------------------------- | ---------------------------------------------------- |
| **Oxlint** (+ `oxlint-tsgolint`) | Type-aware linting                                   |
| **Oxfmt**                        | Formatting (import + Tailwind class sort)            |
| **Husky**                        | Git hooks                                            |
| **commitlint**                   | Conventional commit messages                         |
| **lint-staged**                  | Format + lint staged files on commit                 |
| **Knip**                         | Unused files / deps / exports                        |
| **Storybook 10**                 | Design-system stories (`apps/web`)                   |
| **Vitest 5**                     | Unit tests                                           |
| **Playwright**                   | E2E tests                                            |
| **vite-plugin-pwa**              | PWA (Workbox SW + web manifest; RR SPA precache fix) |

Recommended editor extension: `oxc.oxc-vscode` (see `.vscode/extensions.json`).

## Workspace layout

```text
apps/web          CSR SPA (feature-sliced)
apps/native       Expo iOS and Android client
apps/api          Fastify server
packages/shared   Contracts, API client, cache policy, wardrobe logic and translated copy
```

Shared versions are pinned via `pnpm-workspace.yaml` `catalog` (`typescript`, `zod`, `vitest`, `@types/node`).

## Conventions

- **Feature-sliced design** on the web app (`app` / `pages` / `widgets` / `features` / `entities` / `shared`)
- **kebab-case** file and folder names (`unicorn/filename-case`)
- Every public module lives in a **folder** and re-exports via `index.ts`
- Keep one component per TSX file. Put domain actions in adjacent `use-*.ts` hooks, pure helpers in `*.utils.ts`, and named types in `*.types.ts`. Validate external data using the shared schemas.
- Web and Expo create a Zustand store and a TanStack Query client for each signed-in account. Zustand holds the closet search and filters. Query options in `@closet/shared/state` use the API client’s account-specific offline snapshots. Keep transient UI state local.
- Use `@/` for files in the current workspace’s `src` directory, including re-exports and dynamic imports. Import shared modules through `@closet/shared` from the apps. Web also uses `~/` for project files and `#config/` and `#styles/` for build-time imports. Expo uses `@catalog/` for shared images.
- Store interface copy and accessibility labels for both languages in `packages/shared/src/copy.ts`. Use `t()` on web and the session’s `c` on Expo. Keep server-only messages in `apps/api/src/locales`. The shared tests compare translation keys and placeholders.
- Use named decisions or early returns for conditions with more than four operands. Keep ternaries to simple two-way choices. Use guard clauses, named values or lookup tables for multiple outcomes. Use a boolean condition for optional JSX, such as `items.length > 0 && <List />`.
- `pnpm check:architecture` rejects relative imports and nested ternaries. It runs inside `pnpm check`. It checks for explicit `any`, type assertions, non-null assertions, misplaced type declarations, multiple components, inline props and direct API calls in components.
- React Router route modules stay thin and compose FSD pages
- Child routes use **`clientLoader` / `clientAction`** (CSR SPA mode)
- Commits follow Conventional Commits (`feat:`, `fix:`, `chore:`, …)

## Using a separate PostgreSQL server

- Node.js **22.22+** (React Router 8 requirement; 22.17 shows a warning)
- pnpm 10+
- PostgreSQL or Docker / OrbStack

### Setup

```bash
cp -n .env.example .env
pnpm install
pnpm docker:up
pnpm db:migrate
```

The example configuration uses mock providers. To test real authentication, set `AUTH_PROVIDER=clerk` and `VITE_AUTH_PROVIDER=clerk`, then configure `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` and the matching `VITE_CLERK_PUBLISHABLE_KEY`. Keep the secret on the server.

With real Clerk keys, onboarding and shell routes require sign-in. Sign-up defaults to `/onboarding`. Returning users go to their requested page or `/today`. Already-signed-in visits to `/sign-in` / `/sign-up` redirect into the app; SSO callback refresh does the same if a session already exists.

In the Clerk Dashboard → **Paths / Redirects**, allow:

- `http://localhost:5173/sso-callback`
- `http://localhost:5173/sign-in/sso-callback`
- `http://localhost:5173/sign-up/sso-callback`

(and the `127.0.0.1` variants if you browse that host). Locally prefer empty `VITE_API_BASE_URL` so the Vite `/v1` proxy avoids CORS.

## Develop

```bash
pnpm dev          # web (:5173) + api (:8080)
pnpm storybook    # design system on :6006
pnpm check        # fmt + lint + typecheck + test + knip
```

Web proxies `/v1` and `/health` to the API during local development.

## Scripts

| Script                        | Purpose                        |
| ----------------------------- | ------------------------------ |
| `pnpm build`                  | Build shared → api → web       |
| `pnpm typecheck`              | Typecheck all packages         |
| `pnpm lint` / `pnpm lint:fix` | Oxlint (type-aware)            |
| `pnpm fmt` / `pnpm fmt:check` | Oxfmt                          |
| `pnpm test`                   | Unit tests (Vitest)            |
| `pnpm test:e2e`               | Playwright e2e (web)           |
| `pnpm storybook`              | Storybook dev server           |
| `pnpm knip`                   | Unused code / dependency audit |
| `pnpm check`                  | Full quality gate              |
| `pnpm db:migrate`             | Apply migrations               |

## PWA

Web is installable via **vite-plugin-pwa** (Workbox) + **@vite-pwa/assets-generator**.

- Manifest: `apps/web/pwa.manifest.ts` (icons in `public/`; regenerate with `pnpm --filter @closet/web pwa:assets`)
- Service worker: React Router `buildEnd` runs `scripts/fix-pwa-precache.mjs` after SPA `index.html` exists (vite-plugin-pwa alone cannot see it — RR Framework SPA timing)
- Route discovery is `initial` so offline navigation does not depend on lazy `/__manifest`
- Update prompt: `src/features/pwa-reload-prompt`
- Preview: `pnpm --filter @closet/web build && pnpm --filter @closet/web start` (HTTPS or localhost)

## Design system

MD3-inspired tokens live in `apps/web/src/app/styles/tokens.css` with a green primary seed. Primitives are under `apps/web/src/shared/ui` with Storybook coverage for Button and Chip to start.

## Release 1 product surface

End-to-end MVP is implemented on this foundation:

- Onboarding (skippable style + city → add clothes / sample catalog → first outfit + feedback)
- My Closet (photo upload + mock/OpenAI vision → confirm → CRUD)
- Today (deterministic outfit engine, weather via Open-Meteo/mock, like/dislike/save/regenerate)
- Contextual stylist chat (intent parsing + wardrobe-only recommendations)
- Discover wardrobe gaps and saved product ideas and optional live offers with Clerk

### Optional integrations

| Capability    | Env                                             | Fallback                               |
| ------------- | ----------------------------------------------- | -------------------------------------- |
| Vision / LLM  | `OPENAI_API_KEY` (+ optional `OPENAI_BASE_URL`) | Deterministic mock providers           |
| Weather       | `WEATHER_PROVIDER=open-meteo`                   | `mock` fixed snapshot / test mode      |
| Media storage | `LOCAL_STORAGE_DIR`                             | Local filesystem under `.data/storage` |

Seeds for cities, clothing categories and occasions run on API boot. Demo seeding through `POST /v1/demo/seed` requires local mock auth.
