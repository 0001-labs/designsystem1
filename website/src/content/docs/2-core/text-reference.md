---
title: Interface text reference
description: Details and options for Interface text, to look up after reading the guide.
---

Read the [Interface text](/2-core/text/) guide first.

## API

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | string | Empty | Translation key. Without it, slot text supplies the key. |
| `literal` | boolean | `false` | Show the text as written. Cut at its width, it fades over its last square, never an ellipsis; text that fits stays crisp. |
| `tone` | `muted`, `title`, `warning`, `danger` | None | A quieter grey, the title grey, the warning colour (`--ds-warning-color`) for something that needs care, or the danger colour (`--ds-danger-color`) for a failure or a loss. |
| `size` | `small`, `heading`, `display` | None | 10px; a 13px heading on one square; a 20px title on two squares. |
| `strong` | boolean | `false` | The medium weight. |
| `wrap` | boolean | `false` | Let the text run over several lines, each one square. |

Without attributes the element is one control high, so it sits in a row of one square. There is no `variant` attribute.

## Cut words fade

Wherever Design system 1 cuts words that do not fit (a literal text, a row's name, a menu entry, a calendar's title), they fade out over their last square, never ending in an ellipsis. Words that fit stay crisp. The fade is a mask on the words, so it fades into whatever is behind them, and it runs to the left in a right-to-left page. It is drawn only while the words are marked `data-cut="end"`; the components measure and mark their own words as they resize, render or change.

A page without Lit marks the native classes (`.ds-row__name`, `.ds-menu__item`, `.ds-notice__title`, `.ds-progress__label` …) with one call from `@0001-labs/design-system-1/ds1/1-root/cut-fade`:

```js
import { startCutFades } from "@0001-labs/design-system-1/ds1/1-root/cut-fade";
const stop = startCutFades(); // marks them in the page, and keeps marking them as it changes
```

A component of your own owns a watcher: `watchCuts()` with `select(root, selector)`, `measure()` after each render and `disconnect()`, or, in Lit, `new CutFades(this, { selector: ".label" })`, which measures after every update. Its stylesheet clips the words (`text-overflow: clip`) and fades them under the mark:

```css
.label[data-cut="end"] { mask-image: linear-gradient(to right, #000 calc(100% - var(--ds-unit)), transparent); }
.label[data-cut="end"]:dir(rtl) { mask-image: linear-gradient(to left, #000 calc(100% - var(--ds-unit)), transparent); }
```

Put the words in an element of their own when their box has a fill, so the fill stays whole.
