---
title: Installation
description: Start with HTML and CSS, then add interactive components when needed.
---

For ordinary HTML, [download a complete example](/start-here/examples/html/). It uses the public stylesheet and module directly.

Install the package for a project with a build step, or to host a pinned copy of the files yourself.

## Install the package

```sh
npm install @0001-labs/design-system-1
```

For interactive components, see the [component catalogue](/2-core/overview/#choose-a-piece) and each component's import/API documentation. The package is another distribution channel, and it may lag the current documentation release; check that a component exists in the installed version. Include the module on static pages too. It fits the desktop grid to the window and installs the five-G shortcut.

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

The public `ds1.css` and `ds1.js` URLs follow the current documentation release. For a pinned or offline copy, host the package's files on your own site:

Copy `ds1.css` and `ds1.js` beside the package’s `dist/` and `ds1/` folders. Keep that layout when you serve the files so the module can load its chunks and the stylesheet can find its fonts.

```html
<link rel="stylesheet" href="./ds1.css">
<script type="module" blocking="render" src="./ds1.js"></script>
```

jsDelivr serves the same files by version, at `https://cdn.jsdelivr.net/npm/@0001-labs/design-system-1@latest/` or with an exact version in place of `latest`.

[Root](/) · [Scaling](/1-root/scaling/) · [Theming](/1-root/theming/)
