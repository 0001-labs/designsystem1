---
title: Installation
description: Start with HTML and CSS, then add interactive components when needed.
---

For ordinary HTML, follow [Let's begin](/). It uses the current public stylesheet and fonts, with no framework or build step. [Download a complete example](/start-here/examples/html/) to begin.

Install the package for a project with a build step, or to host a pinned copy of the files yourself.

## Install the package

```sh
npm install @0001-labs/design-system-1
```

For interactive components, see the [component catalogue](/2-core/overview/#component-overview) and each component's import/API documentation. The package is another distribution channel, and it may lag the current documentation release; check that a component exists in the installed version. CSS-only pages do not need that package or its JavaScript bundle.

## Use it with a bundler

In a project with a bundler that handles CSS, import the stylesheet and the components once, at your entry point:

```js
import "@0001-labs/design-system-1/styles";
import "@0001-labs/design-system-1";
```

The first line loads the foundations. The second registers every `ds-*` element and exports the shared modules, such as `setThemeMode` and `setLanguage`. Then write the elements in your markup:

```html
<ds-button>Save</ds-button>
```

React apps use the same `ds-*` elements directly. Server-rendered apps register the components in the browser.

## What the package holds

| Path | What it is |
| --- | --- |
| `ds1.css` and `ds1.js` | The stylesheet and component module to load in HTML. |
| `dist/` | The built bundle with Lit included, its JavaScript chunks and its types. |
| `ds1/` | The source: components, stylesheets and fonts. |

| Import | What it gives you |
| --- | --- |
| `@0001-labs/design-system-1` | The component modules, `dist/index.js`. |
| `@0001-labs/design-system-1/styles` | The foundations, `ds1/1-root/one.css`. |
| `@0001-labs/design-system-1/ds1/*` | Any source file. |
| `@0001-labs/design-system-1/dist/*` | Any built file. |

## Hosting the files yourself

The public URLs in [Let's begin](/) follow the current documentation release and need a connection. For a pinned or offline copy, host the package's files on your own site:

Copy `ds1.css` and `ds1.js` beside the package’s `dist/` and `ds1/` folders. Keep that layout when you serve the files so the module can load its chunks and the stylesheet can find its fonts.

```html
<link rel="stylesheet" href="./ds1.css">
<script type="module" src="./ds1.js"></script>
```

jsDelivr serves the same files by version, at `https://cdn.jsdelivr.net/npm/@0001-labs/design-system-1@latest/` or with an exact version in place of `latest`.

[Let's begin](/) · [Scaling](/1-root/scaling/) · [Theming](/1-root/theming/)
