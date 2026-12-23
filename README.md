# Design system 1

A complete set of building blocks for keeping your design consistent.

```sh
npm install @0001-labs/design-system-1
```

```js
import '@0001-labs/design-system-1/styles'
import '@0001-labs/design-system-1/ds1/2-core/ds-button'
```

```html
<ds-button>Save</ds-button>
```

With Vite, one plugin ships only the parts a site uses, styles included. It has no settings:

```js
// vite.config.js
import designSystem from '@0001-labs/design-system-1/vite'

export default { plugins: [designSystem()] }
```

[Documentation](https://designsystem1.com/) · [MIT code license](LICENSE)

Third-party fonts have their own licenses.

Once a day a page tells designsystem1.com its address, the package version and which components it drew, so the version in use can be tracked. It never sends anything about the person visiting, and pages on localhost send nothing. Turn it off with `<meta name="ds1-live" content="off">`.

Optional open-source extensions share the same components and tokens:

- **Native** — the Swift package in `native/`; Android is coming soon.
- **MailKit** — email rendering, `extensions/mailkit`.
- **VisKit** — device, window and app presentation, `extensions/viskit`.
- **Flair** — letters and grid pieces built from small parts of motion, ready, combined or generated from a seed, `extensions/flair`.
- **AppLike** — application controls and the components one application each needed, `extensions/applike`.

Import an extension explicitly, for example:

```js
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-loading'
```

The core bundle does not load extensions or application backends. React apps use the same `ds-*` elements.

[Extensions](https://designsystem1.com/extensions/)

## Docs kit

`docs-kit` builds a static documentation site from Markdown and TSX pages with these components. Its build tools are not installed with the package, so add them to the site:

```sh
npm install --save-dev tsx@4 vite github-slugger@2 hast-util-from-html@2 hast-util-to-html@9 hast-util-to-string@3 js-yaml@4 postcss@8 postcss-selector-parser@6 rehype-raw@7 remark-gfm@4 remark-parse@11 remark-rehype@11 remark-smartypants@3 shiki@3 unified@11 unist-util-visit@5
```

```ts
// docs/docs.config.ts
import { defineSite } from '@0001-labs/design-system-1/docs-kit'

export default defineSite({
  site: 'https://example.com',
  title: 'Shop',
  docPage: './src/DocPage.tsx',
  sidebar: [{ label: 'Start', slug: '' }],
})
```

```ts
// docs/src/DocPage.tsx
export { default } from '@0001-labs/design-system-1/docs-kit/layout/DocPage'
```

For in-place editing, install `@0001-labs/aa` alongside the library and import `DocsEditor` from `@0001-labs/design-system-1/docs-kit/editor`. The Voyage preset’s CSS properties are available as `@0001-labs/design-system-1/libraries/voyage.json`.

Write pages in `docs/src/content/docs`, starting with `index.md`, then build with `tsx node_modules/@0001-labs/design-system-1/docs-kit/src/cli.ts build docs`. Use `dev` in place of `build` for a local server.

## Component ownership

In the source checkout, `vp run components:find "DS coSzdm" --simulate-removal` traces Button through its files and references. It reports imports that would break, without deleting files. A file or folder named after a key in `.id` (`ds-button.ts`, `button-split.ts`, `constraints/`) belongs to that component; `vp run components:check` requires every component and its styles to resolve to one. Other matches need review, not whole-file deletion. The scan covers this checkout, not live editor pages or other products. Keep the allocation reserved after removal.
