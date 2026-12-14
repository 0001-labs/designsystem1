---
title: Checkbox
description: A box that is ticked or not, around a native input, standing on the grid as an icon does.
---

`ds-checkbox` draws a checkbox around a native input: a box one control (16px)
square, on the lower sixteen at the start of its square, as an icon stands, so
it takes one square and its words begin on the next. Its corners are a
picture's 4px; ticked or mixed, it fills with the accent and the check stands in
the ink on it. It follows the shared scale and palette and keeps its focus ring
visible.

```html
<label><ds-checkbox><input type="checkbox" name="updates" /></ds-checkbox>Updates</label>
```

The native input keeps the label, ref, disabled fieldset behavior, events and
form owner, required validation, FormData and native reset; its `indeterminate`
property draws the mixed state.

In React, put the native input inside `ds-checkbox` and give it an accessible label. Register the element in the browser before hydration.

```tsx
<ds-checkbox>
  <input type="checkbox" name="updates" aria-label="Updates" checked={updates}
    onChange={e => setUpdates(e.currentTarget.checked)} />
</ds-checkbox>
```

Product wrapper classes arrange the checkbox in a row; the shared component owns
the box, the mark, colors, focus and the disabled face. Do not retain product CSS
for those parts.

## Design examples

<doc-component-example example="choice-checklist"></doc-component-example>

## Its own tokens

`--ds-checkbox-size` (the box, at most the square it stands in), `--ds-checkbox-corner-size` and `--ds-checkbox-fill` (ticked or mixed). They are unset by default: each face reads its token first and falls back to its own measure, so a page that sets none draws exactly as before. Lengths are unscaled pixels, multiplied by the surface scale (`--ds-sf`) where the component is drawn. Design system 1's component editor sets them live for every page that links the base sheet; a page can also set them itself.
