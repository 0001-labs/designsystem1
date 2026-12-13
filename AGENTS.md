# Design system 1

> **Read first:** `/Users/joachim/.agents/harness-instructions.md` (harness instructions), `/Users/joachim/0001/AGENTS.md` (0001). This file wins where they differ.

Ezo list: [`01Dgsn`](https://ezo.gs/01Dgsn) (Design system 1). Product code `DS1`.

Open-source Lit components, optional extensions, the Swift package and the documentation at designsystem1.com. The hosting Worker, the owner's editor under `/app/` and its backend live in `host/` (its own brief); the library never imports from `host/`. How 0001 designs with it is the [0001-design skill](/Users/joachim/.agents/skills/0001-design/SKILL.md).

## Glossary

One word for each thing, in code, docs, briefs and replies.

| Word | Means | Never |
|---|---|---|
| **view** | one app screen, arranged by `ds-view` | page for an app screen |
| **message** | anything DS1 tells a person, through `ds-message` | notice, alert, snackbar |
| **medium** | how a message reaches a person: toast, banner, inline, app | form, kind |
| **overlay** | a panel above the view, `ds-overlay`, typed drawer, sheet or popover | dialog or modal as a name |
| **design** | a look on the constraints: colours, fonts and appearance; DS1 is one, a client's another | theme, skin |
| **constraints** | what every design stands on: grid, scale, alignment, readable text, contrast and the checks | foundation, base |
| **square** | the 20px measure; a row is one square high | unit, cell, grid step |
| **row** | one line in a list, one square high, pressable as a whole | item, entry |
| **sidebar** | the column of rows at an app's side that moves between places, `ds-sidebar` | menu, nav bar |
| **component** | every `ds-*` building block | control |

## Rules

- **No product names.** DS1 is a general design system: never name 0001's products in components, comments, CSS, examples, docs or the website. Describe a component on its own terms ("one control high"), never by the product it came from.
- **Lit is the web interface**, in plain HTML and React alike. CLASSless and the vanilla stylesheet are retired; native classes still exported are compatibility for existing consumers, not a second interface, and never get new examples.
- **Constraints, design, product.** The constraints are shared by every design; a design changes only public appearance tokens (`ds1/1-root/foundation.ts` guards the geometry inputs); products own content and behaviour. Add a missing capability here, never in a consumer.
- **Constraints are code.** A general rule goes into `ds1/1-root/constraints/constraints.ts` with its `inspect`, and the component keeps it in its own CSS. `?constraints=site` checks a live site.
- **Stable IDs.** The root `.id` owns DS allocations, inherited by subfolders. Claim a new key with `id1 allocate DS stable-key coLLLL`; keep its key and code when an implementation moves. Adoption reads this registry directly. Source carries no ID comments or ID folders: a file or folder named after its key (`ds-button.ts`, `button-split.ts`, `constraints/`) belongs to that component. `vp run components:find "DS coSzdm" --simulate-removal` lists owned files and references without deleting anything; `components:check` requires every component and its styles to resolve to a key and validates catalogue references. Keep allocations reserved when components retire.
- **Additive API.** Products take components from the package at exact versions; components keep their stable IDs and share the package release. Keep exports compatible, including the `DS1/` alias of lowercase `ds1/` (never a second copy behind it).
- **Licensed artwork stays out of npm.** Studio fonts and VisKit bezel and status artwork are hosted at `https://designsystem1.com/ds1/licensed/v1/`; only the approved public example files ship in the docs.
- **Live use.** `define` notes every component a page draws, and `1-root/live.ts` sends the page's address, version and components to designsystem1.com once a day; pages without https and pages with `<meta name="ds1-live" content="off">` send nothing. `scripts/versions.mjs` writes `1-root/version.ts` on release.
- **Generated files are never edited**: the Swift package's (`vp run native:tokens`), the palette CSS, and icons (`vp run icons:build`).

## Folders

- `ds1/`: `1-root` tokens, fonts and runtime (scaling, themes, keys, i18n, constraints), `2-core`, `3-unit`, `4-page` components, `x-icon` icons (`app-` logos, `flag-` flags), `extensions/` (MailKit, VisKit, AppLike, Flair: opt-in, never in the core bundle).
- `native/apple`: the Swift package (module `DS1`). Apps reference `native/apple` in their exact npm release of `@0001-labs/design-system-1`.
- `packages/docs-kit`: the documentation kit (TSX on the server, MDX in `website/src/content/docs`), renders docs at build time. DS1 ships links, sections and sample code in HTML. JavaScript enhances the page and runs previews. Aa, Drag and Consistency Docs take the `documentation` export through Sync 1.
- `website/`: source documentation and its build. Public docs at designsystem1.com are editor-owned Consistency site `91PMRH` (wood-whip-black.c9y.site), routed by `Consistency/platform/docs-routes`. Read each live page and preserve its revision before editing; rebuilding this folder does not publish those pages. The host still serves stylesheets and owner surfaces.


## Scripts

`vp run check` checks font stacks and runs the arrow tests (`vp run test`). Regenerate the portable face and MailKit copy from the bundled subset with `node scripts/fonts/embed-arrows.mjs`. Keep runtime constraint inspection, type checks and package validation.

**Release immediately.** When a change is done and its checks pass, commit, push and release it at once, without asking. The host Worker deploys the same way ([its brief](host/AGENTS.md)).

- `vp run check`, `vp run build`; `vp run docs:dev` and `vp run docs:build` (`docs:audit` checks that each sidebar starts expanded and links every public guide, plus page weight, component coverage and editing round trips).
- `vp run package:check` tests the real tarball, including the browser entries `ds1.css` and `ds1.js`: exports, extension isolation, shared icons and component loading. It reports package sizes. The package includes source and omits source maps.
- `vp run native:build` builds the Swift package and tests the bundled glyphs and text styles.
- `vp run release patch|minor` from a clean `main` (`--dry-run` first): it commits the version and pushes a tag; GitHub Actions publishes through npm trusted publishing. Confirm with `npm view`; `release current` retries a failed push.
- `vp run publish:source` puts the committed source on GitHub as one commit on top of its `main`: local history stays here, and the licensed fonts and device artwork stay out.

## Docs editing

Public docs: edit the current native page on Consistency site `91PMRH`, preserving unrelated fields, build, base and revision. Keep relevant source documentation current too. The host's older in-place editor and R2 saves do not own the public pages.

## Git

- No `Co-Authored-By` lines. GitHub carries only a minimal PR description: no comments or reviews.
