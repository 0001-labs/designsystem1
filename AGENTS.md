# Design system 1

> **Read first** · [Harness](/Users/joachim/.agents/harness-instructions.md) and [studio](../../AGENTS.md).

Ezo list [Design system 1](https://ezo.gs/01Dgsn).

Lit components, extensions, Swift and designsystem1.com. The library never imports [host](host/AGENTS.md), which owns the Worker and editor. Follow [Design](/Users/joachim/.agents/skills/0001-design/SKILL.md).

## Glossary

| Word | Means | Never |
|---|---|---|
| **view** | one app screen, arranged by `ds-view` | page for an app screen |
| **message** | anything DS1 tells a person, through `ds-message` | notice, alert, snackbar |
| **medium** | how a message reaches a person: toast, banner, inline, app | form, kind |
| **overlay** | a panel above the view, `ds-overlay`, typed dialog, drawer, sheet or popover | modal |
| **family** | what a component is for, as the guides and Figma sort it; `shared/component-directory.ts` holds every name, family, HTML root and layer once | category, layer |
| **design** | a look on the constraints: colours, fonts and appearance; DS1 is one, a client's another | theme, skin |
| **constraints** | what every design stands on: grid, scale, alignment, readable text, contrast and the checks | foundation, base |
| **square** | the 20px measure; a row is one square high | unit, cell, grid step |
| **row** | one line in a list, one square high, pressable as a whole | item, entry |
| **sidebar** | the column of rows at an app's side that moves between places, `ds-sidebar` | menu, nav bar |
| **component** | every `ds-*` building block | control |

## Rules

- **No product names.** Keep 0001 product names out of components, comments, CSS, examples, docs and the site. Describe components by behaviour.
- **Lit** serves HTML and React. CLASSless and vanilla CSS are retired. Existing native classes are for compatibility only.
- **Constraints, design, product.** The constraints are shared by every design; a design changes only public appearance tokens (`ds1/1-root/foundation.ts` guards the geometry inputs); products own content and behaviour. Add a missing capability here, never in a consumer.
- **Constraints are code.** A general rule goes into `ds1/1-root/constraints/constraints.ts` with its `inspect`, and the component keeps it in its own CSS. `?constraints=site` checks a live site.
- **Stable IDs.** The root `.id` owns DS allocations, inherited by subfolders. A variant, Swift twin, asset, example or layer heading uses its component's ID unless it has its own tag or page. For a new component, `components:check` prints the `system id allocate DS key coLLLL` line to run, then `vp run id`; keep the key and code when an implementation moves. System derives component use from the same tags and IDs. Source carries no ID comments or ID folders: a file or folder named after its key (`ds-button.ts`, `button-split.ts`, `constraints/`) belongs to that component. `vp run components:find "DS coSzdm" --simulate-removal` lists owned files and references without deleting anything; `components:check` requires every component and its styles to resolve to a key and validates catalogue references. Keep allocations reserved when components retire.
- **Additive API.** Products pin exact package versions. Preserve component IDs and exports, including the uppercase DS1 alias.
- **Only what a site uses.** `ds1/vite.mjs` and `ds1/purge.mjs` cut the package to the names a site writes. List modules that act on load in `sideEffects`; `scripts/check-package-use.mjs` guards that and first-load sizes.
- **Licensed artwork stays out of npm.** Studio fonts and VisKit bezel and status artwork are hosted at `https://designsystem1.com/ds1/licensed/v1/`; only the approved public example files ship in the docs.
- **Live use.** On HTTPS, `1-root/live.ts` reports addresses, versions and components daily unless `<meta name="ds1-live" content="off">` is set. Releases generate `1-root/version.ts`.
- **Generated files are never edited**: the Swift package's (`vp run native:tokens`), the palette CSS, and icons (`vp run icons:build`, which draws the mark and favicons from [Visual](https://vi.0001.dev/asset/xozpaW)).

## Folders

- `ds1/`: `1-root` tokens, fonts and runtime (scaling, themes, keys, i18n, constraints), `2-core`, `3-unit`, `4-page` components, `x-icon` icons (`app-` logos, `flag-` flags), `extensions/` (MailKit, VisKit, Flair, chat surfaces and `applike` imports: opt-in, never in the core bundle).
- `native/apple`: the Swift package (module `DS1`). Apps reference `native/apple` in their exact npm release of `@0001-labs/design-system-1`.
- `packages/docs-kit` renders Markdown and HTML in `website/src/content/docs` at build time. Register example components in `website/docs.config.ts`. `scripts/stage-docs-kit.mjs` ships it in npm. Drag and ID-1 install it.
- `website/` ships through `host/`. Consistency overlays edited guide text through `platform/docs-routes`.

## Scripts

`vp run check` checks font stacks and runs the arrow tests (`vp run test`). Regenerate the portable face and MailKit copy from the bundled subset with `node scripts/fonts/embed-arrows.mjs`. Keep runtime constraint inspection, type checks and package validation.

**Commit, push and release immediately after checks.** Follow the [host brief](host/AGENTS.md) for deployment.

- `vp run check` and `vp run build` check the library. `vp run docs:dev` previews guides. `vp run docs:build` audits navigation, weight, coverage and round trips. Run `vp run bombadil:ds1` from System against that build at phone and desktop widths. The scaled view regression lives in `scripts/bombadil/papercuts.html`.
- `vp run package:check` verifies the tarball, browser entries, exports, extension isolation, icons and component loading. npm carries the built files, the docs kit and no component source or maps.
- `vp run native:build` builds the Swift package and tests the bundled glyphs and text styles.
- `vp run release patch|minor` from a clean `main` (`--dry-run` first): it commits the version and pushes a tag; GitHub Actions publishes through npm trusted publishing. Confirm with `npm view`; `release current` retries a failed push.
- `vp run publish:source` puts the committed source on GitHub as one commit on top of its `main`: local history stays here, and the licensed fonts and device artwork stay out.

## Docs editing

Edit public guides in Consistency site `91PMRH`. Preserve unrelated fields, build, base and revision. Keep source documentation current.
