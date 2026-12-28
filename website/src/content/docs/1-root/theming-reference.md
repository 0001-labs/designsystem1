---
title: Theming reference
description: Details and options for Theming, to look up after reading the guide.
---

Read the [Theming](/1-root/theming/) guide first.

## Before the first paint

`ds1/1-root/theme-bootstrap.js` is a classic script with no imports. Inline it in the `<head>`, before the stylesheets, so the first paint is already in the chosen theme. Set any options on `window.DS_ONE_PREFERENCES` before it:

```html
<head>
  <script>window.DS_ONE_PREFERENCES = { themeStorageKey: 'product:theme' };</script>
  <script>/* the text of 1-root/theme-bootstrap.js */</script>
  <link rel="stylesheet" href="/ds1/one.css" />
</head>
```

A build can inline the file's text (in Vite, import it with `?raw`). A page that cannot inline loads it with a plain `<script src="/ds1/1-root/theme-bootstrap.js"></script>`, not a module, so rendering waits for it. The file is in the npm package.

| Option | Default | What it does |
| --- | --- | --- |
| `themeStorageKey` | `ds-one:theme` | Where the choice is stored. Keep a product's existing key so saved choices carry over. |
| `themeDefault` | `'system'` | What a visitor who has chosen nothing sees: `'light'` or `'dark'` keeps that theme, whatever the system, until they choose. Nothing is stored until they do, and a stored choice always wins. |
| `themeMode: 'system'` | Off | Follow the system and never read or write a stored choice, for surfaces such as documentation. |
| `themePaper` | `{ light: '#ffffff', dark: '#2a2a2a' }` | The canvas and theme-color in each theme; `false` leaves both to the page. |

A site that has always been light keeps it for first visits:

```html
<script>window.DS_ONE_PREFERENCES = { themeStorageKey: 'theme', themeDefault: 'light' };</script>
```

The script also sets `lang` on the root, from `window.DS_ONE_I18N`:

- On a page whose address names its language (`/ja/…`), with `languageFromAddress: true`, the address's language, matched against `routing.languages`, then `languages`, then every language of the list. The stored choice is not changed.
- Otherwise the language module's stored choice (`storageKey`, `persist: false` to skip it, `languages` to allow only those).
- With `langTarget` set, the root's `lang` is left to the page.

See [Languages](/1-root/languages/#choosing-and-remembering-a-language).

After the first paint it keeps the page right: in System mode it follows `prefers-color-scheme` as it changes, and it applies the choice again when another tab stores one and when a page returns from the back-forward cache. A change crosses from one theme to the other in a view transition of the root; with reduced motion it changes at once.

## A design from a few choices

A product that dresses itself in a company's look describes it in six choices and one typeface, and `designTokens()` turns them into public tokens (`ds1/1-root/design.ts`). A choice left at its default writes nothing, so an unset design changes nothing.

```javascript
import { designTokens } from "@0001-labs/design-system-1";

const tokens = designTokens({ corners: "square", scale: "display", surface: "paper", headingTypeface: "Georgia, serif" });
for (const [name, value] of Object.entries(tokens)) surface.style.setProperty(name, value);
```

| Choice | Values | Tokens |
| --- | --- | --- |
| `corners` | `square`, `rounded`, `circular` | `--ds-corner-size`, `--ds-card-corner-size`, `--ds-button-inset` |
| `scale` | `quiet`, `regular`, `display` | `--ds-display-scale`: display text at 0.75, 1 or 1.5 times its size |
| `spacing` | `tight`, `regular`, `airy` | `--ds-space-scale`: the gaps between blocks of writing at 0.5, 1 or 2 times |
| `surface` | `flat`, `paper`, `dark` | `--ds-surface-grain`, a grain to lay on a background, or `color-scheme: dark` |
| `images` | `plain`, `mono`, `soft` | `--ds-image-filter`, which a card's picture reads |
| `layout` | `minimal`, `grid`, `editorial` | `--ds-design-measure`, the page's measure in squares; `designMeasure()` gives it as a number for `ds-page` |
| `headingTypeface` | A font stack | `--ds-typeface-heading`, which headings and display text read before `--ds-typeface-medium` |

Colours stay with the colour tokens above, and the product keeps checking their contrast.
