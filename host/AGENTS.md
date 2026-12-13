# Design system 1 host

> **Read first:** `/Users/joachim/.agents/harness-instructions.md`, `/Users/joachim/0001/AGENTS.md`, `../AGENTS.md`.

This Cloudflare Worker serves the owner's places and builds the public guide HTML and assets together. Consistency overlays matching text edits from site `91PMRH`. Earlier scripts and styles from source `740d8a7f` live in the host's R2 guide archive. Keep their original hashed names until the last published reference is gone. Nobody signs in to Design system 1 and nobody owns a library there. All shared UI comes from the `@0001-labs/design-system-1` package; the library and docs build without this folder. Private values (licensed font origins, report contents) stay out of Git: `LICENSED_ORIGINS` is a Worker secret (1Password Agents: Design system 1 LICENSED_ORIGINS).

## Source

- `app/`: the Lit app (no React): the public playground, the owner's editors, dash and icon builder.
- `services/`: hosting and APIs. `/api/docs/` edits these docs in place (`doc-pages.ts`), and the `DesignSystemDocs` entrypoint serves the same API to other Workers; `DesignSystemGateway` serves System.
- No backend of its own: no Convex project, no accounts.

## Rules

- **The live base.** The owner edits DS1's tokens live at `/libraries/design-system-1/`; the Worker keeps the source and history in R2 (`base/state.json`, `base/source/{n}.css`, `services/src/base.ts`) and each save writes `ds1/base/v/{n}.css`, then `ds1/base/latest.css`, which DS1 consumers link after their own stylesheets. Only `:root` token values; anything that could carry rules, imports or addresses is refused. Constraint geometry inputs stay read-only.
- **Owner-only places** (`dash.designsystem1.com`: Feedback, Live, Adoption, Architecture, Examples, Constraints; `icon.designsystem1.com`; on designsystem1.com `/architecture/`, the base editor and editing docs in place) take only the System owner session: `services/src/owner-site.ts` sends a page without it to `/auth/start`, which hands off to sy.0001.dev (clients `ds1`, `ds1-dash`, `ds1-icon` in `System/host/handoff-clients.ts`), and refuses every API request without it. The docs site learns it from the `ds1-owner` marker cookie and `GET /api/owner`.
- **Live use.** Pages report to `POST designsystem1.com/api/live` (`services/src/live.ts`); each page is an empty R2 object under `live/pages/<host><path>` whose metadata holds version, components and when it was first and last seen. The dash's Live page compares them with npm's releases. A product with a `connect-src` policy must allow `https://designsystem1.com` before it takes 0.6.22 or later.
- **Published libraries stay served** at `/ds1/<id>/latest.css` and `/ds1/<id>/v/<n>.css` from R2; nothing writes new ones.
- **Product names stay private.** The Architecture document and adoption snapshots name 0001's products, so they live in private storage (R2, the owner's Ezo item), never in this repository, the public site or Git. The dash's Architecture page shows two of them: the measured report (`reports/architecture-report.json`, one document of blocks that `app/src/docs/architecture-report.ts` draws: layers, map, tables, file tree) and the written document. Fetch the live file into `.reports/` (ignored) before editing, then publish with `vp run architecture:report` or `vp run architecture:upload`; scan adoption with `vp run reports:scan`, which stops on a product that is neither scanned nor excused in `System/server/component-adoption.config.json`.
- **Constraint IDs are permanent** (`../shared/constraint-catalogue.ts`): never renumber or reuse one.
- Fonts live in `/Users/joachim/0001/Visual/Fonts` (its own brief); no font data enters the site or the npm package. The licensed files (`services/src/licensed.ts`) answer every address of an active site in the studio's own workspace, read from the sites registry (D1 binding `SITES`): a new site address needs nothing here. `LICENSED_ORIGINS` holds only origins that registry does not know.

## Checks and deploy

**Deploy immediately.** Run `vp run check`, `vp run build`, `vp run guides:prepare` and `vp run services:dryrun`. After scoped commits, `vp run deploy` requires clean source, rebuilds, checks each built guide before adding archived assets and verifies the dash. Verify the guide routes over HTTP.
