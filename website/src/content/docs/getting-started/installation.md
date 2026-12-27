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

## Ship only what the site uses

With Vite, add the plugin once:

```js
// vite.config.js
import { defineConfig } from "vite";
import designSystem from "@0001-labs/design-system-1/vite";

export default defineConfig({ plugins: [designSystem()] });
```

It has no settings. Each build reads the project's files, finds the elements, classes, `data-ds-*` attributes, tokens and icons they name, and leaves the rest of the library out, styles included. Add or remove a component in the markup and the next build follows. Development stays as it is.

A package built on the library can offer a version without its own copy, under the `design-system-1` export condition. The plugin picks that version, so the site loads each component once.

- An element the files do not name still works when the whole library is imported: it loads, with its styles, when it first appears on a page. The same goes for an icon.
- Names joined in code, such as `var(--ds-${name})` or `ds-button--${kind}`, keep everything they could become, as long as the start is written out.
- Content kept outside the project, such as in a database, is not read. When it uses a `ds-*` class or a `--ds-*` token, write that name in any file of the project.
- A build stops when a script or stylesheet it could not read ahead, such as one an installed package brings, uses a class or token whose styles were left out. The message says which name to write.

Without the plugin, importing one component brings that component and the parts it draws, not the rest. A site that writes another element in its own markup imports that element too:

```js
import "@0001-labs/design-system-1/styles";
import "@0001-labs/design-system-1/ds1/2-core/ds-button";
```

To shorten a stylesheet yourself, in a build script or a Worker, pass it to `purge` with the text, or a list of the texts, that use it:

```js
import { purge } from "@0001-labs/design-system-1/purge";

const short = purge(css, [html, script]);
```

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
| `@0001-labs/design-system-1/vite` | The Vite plugin that ships only what the site uses. |
| `@0001-labs/design-system-1/purge` | The function that shortens one stylesheet, and the readers that find the names a page or script uses. |
| `@0001-labs/design-system-1/docs-kit` | The builder for a documentation site like this one. |

## Hosting the files yourself

The public `ds1.css` and `ds1.js` URLs follow the current documentation release. For a pinned or offline copy, host the package's files on your own site:

Copy `ds1.css` and `ds1.js` beside the package’s `dist/` and `ds1/` folders. Keep that layout when you serve the files so the module can load its chunks and the stylesheet can find its fonts.

```html
<link rel="stylesheet" href="./ds1.css">
<script type="module" blocking="render" src="./ds1.js"></script>
```

jsDelivr serves the same files by version, at `https://cdn.jsdelivr.net/npm/@0001-labs/design-system-1@latest/` or with an exact version in place of `latest`.

[Root](/) · [Scaling](/1-root/scaling/) · [Theming](/1-root/theming/)
