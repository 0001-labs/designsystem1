---
title: Theming
description: Customize colours, typography, spacing and light or dark appearance
---

Theming belongs to Root: CSS custom properties define the appearance that components share. Set defaults on the document and override public tokens on a component or containing surface. Start with the [Root setup](/) and the [Colours](/colours/) and [Fonts](/1-root/fonts/) catalogues.

<span id="quick-customization"></span>
## Color system

<span id="change-accent-color"></span>
### Accent color

The page and the shared components share `--ds-accent-color`. Set the token for the surface you are styling, after loading the foundation styles:

```css
:root {
  --ds-accent-color: var(--ds-apple-green);
  --ds-accent-color: light-dark(var(--ds-apple-green), #529d36);
}
```

### Theme modes

A person chooses Light, Dark or System; System follows the system's appearance as it changes. The choice is one stored value, `light`, `dark` or `system`, under `ds-one:theme` (or the product's `themeStorageKey`). A visitor who has chosen nothing sees System, unless the product sets `themeDefault` to `light` or `dark` (see the options below).

The theme is marked on the root element. Key styles on the class:

| Mark | Values | What it is for |
| --- | --- | --- |
| `light-theme` or `dark-theme` class | One of the two | The canonical mark. `one.css` keys `color-scheme` on it; write `:root.dark-theme` for a rule of your own. |
| `data-theme` | `light`, `dark` | The same theme, kept for pages that key on the attribute. |
| `color-scheme` | `light`, `dark` | `light-dark()` tokens and the browser's controls follow it. Components inherit the `color-scheme` of their surface. |
| `--lightningcss-light`, `--lightningcss-dark` | `initial` or empty | CSS compiled with Lightning CSS's `light-dark()` fallback follows the choice, not the system. |
| The canvas and `<meta name="theme-color">` | The paper | No white flash behind a dark page, and the browser's bars in the paper. |

Without any mark, the document stylesheet follows the system scheme.

<span id="css-variables"></span>
## CSS custom properties

### Colors

Use role tokens for surfaces and text rather than fixed white or black. Document and component tokens are separate:

```css
.article {
  background: var(--ds-background);
  color: var(--ds-text-color);
}

.component-surface {
  background: var(--ds-paper);
  color: var(--ds-text-color);
}
```

### Typography

Document type uses `--ds-typeface-regular`, `--ds-typeface-mono`, `--ds-type-size-default` and `--ds-type-size-small`. The page and the components read the same names. Keep “Inter Arrows” first in a custom font stack so arrows remain consistent. Code uses Iosevka Extended.

### Spacing

Use the shared grid: `--ds-1` is one 20px square scaled by `--ds-sf`; `--ds-05` is half a square. Component surfaces use their resolved `--ds-unit`. Keep rows, padding and gaps on this grid instead of introducing a separate spacing scale. See [Root overview](/#use-the-foundations) for document setup and scaling.

<span id="dark-mode-support"></span>
## Dark mode

### Before the first paint

`ds1/1-root/theme-bootstrap.js` is a classic script with no imports. Inline it in the `<head>`, before the stylesheets, so the first paint is already in the chosen theme. Set any options on `window.DS_ONE_PREFERENCES` before it:

```html
<head>
  <script>window.DS_ONE_PREFERENCES = { themeStorageKey: 'product:theme' };</script>
  <script>/* the text of 1-root/theme-bootstrap.js */</script>
  <link rel="stylesheet" href="/ds1/one.css" />
</head>
```

A build can inline the file's text (in Vite, import it with `?raw`). A page that cannot inline loads it with a plain `<script src="/ds1/1-root/theme-bootstrap.js"></script>`, not a module, so rendering waits for it. Sync 1's `root` export copies it with `"modules": ["theme-bootstrap"]`.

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

### Changing the theme

The theme module (`ds1/1-root/theme.ts`) runs the same script, so a page that did not inline it still gets it, and mirrors it in signals:

```js
import { setThemeMode, getThemeMode, currentTheme, currentThemeMode } from './ds1/1-root/theme';

setThemeMode('system'); // or 'light', 'dark'
```

- `setThemeMode(mode)` stores the choice and puts it on the page; `getThemeMode()` reads it.
- `currentTheme` is the theme on the page, `light` or `dark`; `currentThemeMode` is the choice, which may be `system`.
- `setTheme('light' | 'dark')` chooses a theme, as before. `followSystemTheme()` makes the page follow the system without touching the stored choice, and returns a function that hands it back.
- A change emits `theme-changed` on `window`, with `detail.theme` and `detail.mode`.
- On a page without the module, `window.DS_ONE_THEME` has `mode()`, `theme()`, `set(mode)` and `apply()`.

<span id="copying-it"></span>

A page without the components copies the module with Sync 1's `root` export, `"modules": ["theme"]`: `1-root/theme.ts`, the head script it runs and `preference-options.ts`, the type of `window.DS_ONE_PREFERENCES`. It needs `@lit-labs/signals`. `"modules": ["theme-bootstrap"]` copies the head script alone, for a page that uses `window.DS_ONE_THEME`.

[Cycle](/2-core/cycle/) with `type="theme"` steps through Light, Dark and System. Keeping the choice on an account, the favicon and redrawing canvases belong to the application. See [Preferences](/1-root/preferences/) for the related storage topic.

CSS-only documents can use `color-scheme: light dark` and the existing `light-dark()` tokens. A preview pinned to one scheme must set its own paper, ink and line tokens as well as its scheme: inherited token values may already have resolved at the root.

<span id="component-theming"></span>
## Shape

The corners every component draws, square, rounded or circular, are the reader's choice too, put on by the same head script: see [Shape](/1-root/shape/).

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
| `spacing` | `tight`, `regular`, `airy` | `--ds-space-scale`: the gaps between blocks of prose at 0.5, 1 or 2 times |
| `surface` | `flat`, `paper`, `dark` | `--ds-surface-grain`, a grain to lay on a background, or `color-scheme: dark` |
| `images` | `plain`, `mono`, `soft` | `--ds-image-filter`, which a card's picture reads |
| `layout` | `minimal`, `grid`, `editorial` | `--ds-design-measure`, the page's measure in squares; `designMeasure()` gives it as a number for `ds-page` |
| `headingTypeface` | A font stack | `--ds-typeface-heading`, which headings and display text read before `--ds-typeface-medium` |

Colours stay with the colour tokens above, and the product keeps checking their contrast.

## Component-specific theming

### Button variants

Use the component's public attributes and tokens. A primary button uses the boolean `primary` attribute:

```html
<ds-button primary>Save</ds-button>
```

For a local adjustment, set the role token on the component itself:

```css
ds-button.confirm {
  --ds-button-background-color-primary: light-dark(var(--ds-apple-green), #529d36);
  --ds-button-text-color-on-accent: var(--ds-black);
}
```

<span id="per-component-colors"></span>
### Custom accent colors

A containing surface can supply shared tokens for its children. For one button's fill, use the button token directly so its purpose is clear:

```html
<ds-button primary style="--ds-button-background-color-primary: var(--ds-tuned-red)">
  Remove
</ds-button>
<ds-button primary style="--ds-button-background-color-primary: var(--ds-apple-green)">
  Confirm
</ds-button>
```

## Examples

### Brand colors

Give each role its own token and a light/dark pair. Use the [palette](/colours/) as the source for both versions; do not borrow a warning colour for an unrelated role. Accent fills are opt-in for meaningful states, not automatic decoration on rows or tables.

### Custom font

Load the font before assigning it, then keep the arrow face at the start of both document and component stacks:

```css
:root {
  --ds-typeface-regular: "Inter Arrows", "My Font", system-ui, sans-serif;
}
```

Use the [Fonts catalogue](/1-root/fonts/) to inspect the available faces. This does not change the code font.

## Best practices

1. Set document defaults at the root and local exceptions on the relevant surface.
2. Use documented role tokens and component attributes; do not style component internals.
3. Check light, dark and system appearance, including first paint and restored pages.
4. Maintain readable contrast for text, controls and focus indicators.
5. Keep the shared grid, scale and type rules when customizing appearance.

<span id="learn-more"></span>

Related: [Root overview](/) · [Colours](/colours/) · [Fonts](/1-root/fonts/) · [Preferences](/1-root/preferences/).
