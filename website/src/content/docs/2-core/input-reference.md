---
title: Text input reference
description: Details and options for Text input, to look up after reading the guide.
---

Read the [Text input](/2-core/input/) guide first.

## Attributes

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `type` | string | `text` | Native input type, including email, password, number, date, month, week and time. |
| `name` | string | Empty | Key in form data. |
| `value` | string | Empty | Current value. |
| `label` | string | Empty | Visible field label. |
| `label-text` | string | Empty | Translation key for the label. |
| `placeholder` | string | Empty | Hint inside an empty field. |
| `placeholder-key` | string | Empty | Translation key for the hint. |
| `error` / `error-text` | string | Empty | Literal error or its translation key. |
| `disabled`, `readonly`, `required` | boolean | false | Native field states. |
| `variant` | string | `default` | `default`, `filled`, `outlined`, `row` (18px field in a 20px row), `field` (20px form control) or `plain` (transparent inline field). |
| `revealable` | boolean | false | Show a password visibility button; the public type stays `password`. |
| `quiet-focus` | boolean | false | Suppress the field focus box when its surrounding form supplies the focus treatment. |
| `inputmode` | string | Empty | Native mobile keyboard hint, such as `numeric`. |
| `enterkeyhint` | string | Empty | Label of the touch keyboard's return key: `enter`, `done`, `go`, `next`, `previous`, `search` or `send`. Text areas take it too. |
| `list` | string | Empty | The id of a `<datalist>` beside the field. Its options are mirrored inside the field, which a shadow root would otherwise keep from reaching them, and follow its changes. |
| `suggestions` | property | `[]` | Suggestions offered while typing, as strings or `{ value, label }`; wins over `list`. |
| `aria-label` / `aria-labelledby` | string | Empty | Name the native field, including labels in the parent shadow root. |
| `aria-invalid` | string | Empty | Forward an application validation state to the native field. |
| `aria-describedby` | string | Empty | Copy the referenced description into the field's shadow root. |
| `spellcheck` | string | Empty | Native spelling hint, `true` or `false`. |
| `autocomplete` | string | From `type` | What the browser may fill in, such as `name`, `email` or `new-password`. Without it, `email`, `tel` and `url` fields say so, `password` is `current-password`, and any other field is left to the browser as a native input is. `off` turns autofill off. |

Native constraints include `min`, `max`, `step`, `pattern`, `minlength` and `maxlength`.

## Surface scale

`--ds-sf` is an absolute scale: 1 gives a 20px row and 14px text; 1.5 gives 30px and 21px. Shared components resolve their measures at their own host, so a nested scale does not multiply its parent's scale. Add `data-ds-surface` to an ordinary layout container when its `--ds-unit`-based spacing should use that scale too.

```html
<section data-ds-surface style="--ds-sf: 1.5">
  <ds-input variant="field" label="Name"></ds-input>
  <ds-text literal>Scaled with the field</ds-text>
</section>
```

Colours and typefaces inherit as usual. Resolved dimensions such as `--ds-row-height` and `--ds-type-size-default` are local to each component; set a one-off override on that host. To carry a measure through a whole subtree, use an unscaled base token (`--ds-row-size`, `--ds-control-size`, `--ds-text-size`, `--ds-small-text-size`, `--ds-heading-text-size`, `--ds-text-leading`, `--ds-text-tracking`, `--ds-corner-size` or `--ds-card-corner-size`). Its component computes the scaled value. Keep DS1's default measures unless the existing product layout requires an explicit exception.

```html
<ds-input variant="row" type="password" name="password"
  aria-label="Password" autocomplete="current-password" revealable></ds-input>
```

`input-focus` and `input-blur` report focus changes. Call `focus()`, `blur()`, `select()` or `setSelectionRange()` on the component. `selectionStart`, `selectionEnd` and `valueAsNumber` expose the native field state. External HTML labels focus the field; Enter activates its form's enabled submit button unless an application keyboard handler cancels the event.

## Its own tokens

The `field` variant reads `--ds-input-size` (its height), `--ds-input-padding-size` (its side padding), `--ds-input-corner-size`, `--ds-input-inline-size` (unset fills the row, a length is fixed) and `--ds-input-field-background`. `--ds-input-corner-size` is 2px. The others are unset by default: each face reads its token first and falls back to its own measure. Lengths are unscaled pixels, multiplied by the surface scale (`--ds-sf`) where the component is drawn. Design system 1's component editor sets them live for every page that links the base sheet; a page can also set them itself. A context that sets `--ds-input-height`, `--ds-input-padding` or `--ds-input-radius` keeps its own; the other variants and text areas are unchanged.
