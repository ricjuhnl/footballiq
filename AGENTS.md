# FootballIQ (nextjs_space)

Next.js 16 App Router + React 19 + TypeScript dashboard (standings, predictions, tips)
for 8 European competitions. Tailwind + Framer Motion + sonner. No test suite, no CI — verify with
`yarn lint`, `yarn eslint -c eslint.ssr.config.mjs .`, `yarn tsc --noEmit`, and running the app.

## Commands (Yarn 1 classic, Node >= 20.9)
- `yarn dev` / `yarn build` / `yarn start`
- `yarn lint` — flat `eslint.config.mjs`; Next 16 removed `next lint`
- `yarn eslint -c eslint.ssr.config.mjs .` — SSR/hydration lint, run by the platform after
  every build. Never weaken/delete it to silence errors; fix code using the safe patterns in
  `components/client-only.tsx` and `components/safe-format.tsx`.
- `next.config.js` sets `typescript.ignoreBuildErrors: true` — the build does NOT typecheck;
  run `yarn tsc --noEmit` explicitly.

## Setup
- `cp .env.example .env`; set `FOOTBALL_DATA_KEY`, `ODDS_API_KEY`, `DATABASE_URL` (keys are
  server-side only).
- Postgres: `docker compose up -d db` (or whole stack with `docker compose up -d --build`;
  the web image applies `prisma/migrations` via `prisma migrate deploy` on start, and
  auto-baselines databases created by the legacy `db push` flow — see `docker-entrypoint.sh`).
- Schema changes: `yarn prisma migrate dev --name <change>` — it runs `prisma generate` and
  writes SQL into `prisma/migrations/`, which is COMMITTED (no longer gitignored); deploy applies
  it with `migrate deploy`. Never add migrations that destroy data while dev and production
  databases may be shared.
- `prisma/schema.prisma` uses a RELATIVE Prisma client `output`
  (`../node_modules/.prisma/client`), so `yarn prisma generate` works on any machine and
  `yarn build` finds the generated client for `lib/db.ts`. In the Docker build the builder
  WORKDIR is `/home/ubuntu/football_iq/nextjs_space`, so the relative path resolves to the same
  node_modules location as the old absolute pin — don't change it back.
- Seeding: `yarn prisma db seed` → `scripts/safe-seed.ts` aborts if `scripts/seed.ts` contains
  `prisma.*delete*` (dev and production databases can be shared).

## Architecture
- `app/api/league/[id]` → `lib/football-data.ts` (standings).
- `app/api/fixtures/[leagueId]` and `app/api/tips` → `lib/odds-api.ts`, `lib/predictions.ts`,
  `lib/tips.ts`. League ids/Odds-API sportKeys and tip thresholds live in `lib/constants.ts`
  and `lib/tips.ts`.
- All external calls go through `lib/api-cache.ts`: in-memory Map → `ApiCache` Postgres table →
  provider. TTL 24 h (1 h for empty/failed responses). Free-tier rate limits are strict — never
  add code paths that bypass or force-refresh this cache.
- Europa League: predictions/results only; standings need a paid football-data.org plan.
- `components/` = shared UI helpers (safe-format, client-only, theme provider, sonner toaster);
  `app/components/` = feature components. The bulk of the shadcn UI kit was removed; re-add
  individual components with `npx shadcn add <name>` if needed.
- `STYLE_GUIDE.md` is the UI contract (fonts, design tokens, layout rules) — read before UI work.

## Gotchas
- Dev hydration: Next 16 blocks cross-origin `/_next` HMR websockets. Any host used to browse
  the dev server must be listed in `next.config.js` `allowedDevOrigins`, or the page renders but
  silently never hydrates. Add per-checkout hosts via `next.config.user.json`
  (`{ "allowedDevOrigins": [...] }`, merged into the base list); never use a wildcard.
- `instrumentation-client.js` is system-managed — do not edit, rename, or delete.
- Docker build sets `NEXT_OUTPUT_MODE=standalone`, which retargets `outputFileTracingRoot` in
  `next.config.js` to the parent directory, so the standalone output nests the app under
  `nextjs_space/`. Keep that nesting in the Dockerfile (`WORKDIR /app/nextjs_space`) — Turbopack
  resolves `@prisma/client` via a hashed symlink in `.next/node_modules` pointing at
  `nextjs_space/node_modules`, and flattening the tree breaks it ("Cannot find module
  '@prisma/client-<hash>'", 500s on every API route).

<!-- ASTRYX:START -->
Astryx v0.7.17 · 174 components
CLI: run every command as `yarn astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `astryx theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
