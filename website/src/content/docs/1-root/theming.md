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

### Changing the theme

The theme module (`ds1/1-root/theme.ts`) runs the same script, so a page that did not inline it still gets it, and mirrors it in signals:

```js
import { setThemeMode, getThemeMode, currentTheme, currentThemeMode } from '@0001-labs/design-system-1/ds1/1-root/theme';

setThemeMode('system'); // or 'light', 'dark'
```

- `setThemeMode(mode)` stores the choice and puts it on the page; `getThemeMode()` reads it.
- `currentTheme` is the theme on the page, `light` or `dark`; `currentThemeMode` is the choice, which may be `system`.
- `setTheme('light' | 'dark')` chooses a theme, as before. `followSystemTheme()` makes the page follow the system without touching the stored choice, and returns a function that hands it back.
- A change emits `theme-changed` on `window`, with `detail.theme` and `detail.mode`.
- On a page without the module, `window.DS_ONE_THEME` has `mode()`, `theme()`, `set(mode)` and `apply()`.

<span id="copying-it"></span>

A page without the components imports `@0001-labs/design-system-1/ds1/1-root/theme` on its own. The head script alone is enough for a page that uses `window.DS_ONE_THEME`.

[Cycle](/2-core/cycle/) with `type="theme"` steps through Light, Dark and System. Keeping the choice on an account, the favicon and redrawing canvases belong to the application. See [Preferences](/1-root/preferences/) for the related storage topic.

CSS-only documents can use `color-scheme: light dark` and the existing `light-dark()` tokens. A preview pinned to one scheme must set its own paper, ink and line tokens as well as its scheme: inherited token values may already have resolved at the root.

<span id="component-theming"></span>
## Shape

The corners every component draws, square, rounded or circular, are the reader's choice too, put on by the same head script: see [Shape](/1-root/shape/).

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

[Fonts](/1-root/fonts/) lists every type token. This does not change the code font.

## Best practices

1. Set document defaults at the root and local exceptions on the relevant surface.
2. Use documented role tokens and component attributes; do not style component internals.
3. Check light, dark and system appearance, including first paint and restored pages.
4. Maintain readable contrast for text, controls and focus indicators.
5. Keep the shared grid, scale and type rules when customizing appearance.

<span id="learn-more"></span>

Related: [Root overview](/) · [Colours](/colours/) · [Fonts](/1-root/fonts/) · [Preferences](/1-root/preferences/).

See the [Theming reference](/1-root/theming-reference/) for before the first paint and A design from a few choices.
