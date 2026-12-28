---
title: Token input
description: Native writing, removable values and suggestions on the shared row grid.
---

`ds-token-field` holds a native input, `ds-token` values and an optional
[Select](/3-unit/select/) of suggestions. The native input and the choices stay in light DOM, preserving labels, native
forms, validation, refs and combobox ARIA references. DS1 owns layout, chip faces,
field focus, editing gestures and suggestion navigation. Products own candidate
matching, parsing, validation messages and accepted values.

```html
<label for="people">People</label>
<ds-token-field choose-label="Choose people" separators=",;">
  <ds-token value="one" label="First person" remove-label="Remove first person"></ds-token>
  <input id="people" type="text" autocomplete="off" />
  <ds-select slot="suggestions" role="listbox" aria-label="Choose people">
    <ds-button control="slotted"><button type="button" role="option">Second person</button></ds-button>
  </ds-select>
</ds-token-field>
```

The field assigns stable option IDs, one active descendant and selected state.
The Select keeps focus on the input during pointer selection and handles arrows, Enter,
Escape, scrolling and viewport placement. Escape closes suggestions before a
containing overlay. Home, End and text selection remain native editing keys.
Without suggestions, the field leaves the native input role unchanged.

Listen for `ds-token-commit` with `{text, reason}` (`enter`, `separator`, `input`,
`blur`) and `ds-token-remove` with `{value}`. These are requests: neither event
changes product data or clears the native input. Empty-field Backspace requests
removal of the last removable token. IME composition and modified editing keys
are ignored. A separators string defaults to comma and semicolon; pasted input
containing a separator requests commit after controlled values settle.

Tokens accept `label`, optional `detail` and a `leading` slot for a shared Avatar.
`remove-label` supplies the accessible name and enables removal. Omit it for a
fixed token. Disabled fields, read-only inputs and native disabled fieldsets
block editing and removal. Chips and field rows are one square high; the field
wraps tokens on whole rows and follows the containing or independent DS1 scale.

Keep product rules in the commit and remove events. Classes and styles place the
host; do not rebuild its face. Call `refresh()` after programmatic changes to children.

## Design examples

<doc-component-example example="tokens-tags"></doc-component-example>

## One token

A token is one value a person has added: a keyword, a recipient, a filter. It works alone too.

<doc-component-example example="token"></doc-component-example>

The close button only asks. Pressing it sends `ds-token-remove` with the token's `value`, and the token stays until the page takes it out. A token with no `remove-label` has no close button: it is fixed.

`label` holds the words and `detail` a second, muted value in small type after them. The default slot adds words of the page's own after the label. Words that do not fit fade over their last square, never an ellipsis, in both the label and the detail.

`disabled` disables the close button and stops `requestRemove()`. A disabled `fieldset` around the token does the same, and so does a disabled Token field. A token takes part in a form only to follow that state: it sends no value with the form.


