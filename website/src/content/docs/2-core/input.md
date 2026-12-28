---
title: Text input
description: A labelled field with validation messages and value-change events.
---

A labelled field with validation messages and value-change events.

## Design examples

<doc-component-example example="input-address"></doc-component-example>

<doc-component-example example="input-validation"></doc-component-example>

## Try it

<doc-component-example example="input"></doc-component-example>

<doc-component-example example="input-states"></doc-component-example>

## When to use it

Give a field a visible label. A placeholder is a hint, not a label. Put the reason for an error in `error`, next to the field that needs attention.

## Events and methods

```js
const field = document.querySelector('ds-input');
field.addEventListener('input-change', (event) => {
  console.log(event.detail.name, event.detail.value);
});
```

`input` and `change` bubble through shadow boundaries once, with the host’s current `value`. `input-change` also supplies `{ name, value }`.

The component participates in native forms through `ElementInternals`: a named field contributes to `FormData`, constraints and `error` affect form validity, reset restores its initial value and a disabled fieldset disables its control. `checkValidity()` and `reportValidity()` expose native validation.

Import `ds1/1-root/component-tokens.css` and set `--ds-sf` to the surface scale. The row treatment, password visibility, quiet focus and field colours are shared capabilities; configure them with attributes and `--ds-input-*` tokens rather than injecting styles or buttons into the shadow root.

## React

React uses the element directly. Register it through the product's browser entry; in an application that renders on the server, registration is browser-only.

```tsx
import "@0001-labs/design-system-1/ds1/2-core/ds-input";

<ds-input name="name" label="Name" value={name} required
  onInput={event => setName(event.currentTarget.value)} />
```

`ds-input` owns the control, so `value` and the events are the element's own. Set `variant="field"` for a form control.

Use the input for text, email, password, number, date and time fields. File, colour, checkbox and radio inputs and composite comboboxes need their own shared controls. A combobox's listbox and active-option relationships cannot be passed through as plain text-field attributes.

[Languages](/1-root/languages/)

### Shape preferences

Set `data-ds-shape="square"`, `"rounded"` or `"circular"` on the page, a
`data-ds-surface` container, or one shared control. DS1 supplies the corner
shape and the button inset; the product stores the preference. Rounded uses
4px arcs, or 8px squircles where supported. Circular keeps true round ends.
Every radius follows the component's own `--ds-sf`, including nested scales.
Without the attribute, controls use their normal DS1 defaults.

Buttons, checkboxes, switches, selects and color fields share the
preference. Fields keep 2px corners from `--ds-input-corner-size`. Row and plain inputs and compact menu entries retain their square
edges. Multiline fields keep small 4px corners so a circular preference cannot
cut into writing; `--ds-textarea-radius` can configure those separately.
A surface can set the unscaled `--ds-corner-size`, `--ds-corner-shape`
and `--ds-button-inset` tokens; a specific field can set `--ds-input-radius`.
Do not inject product styles into a shared shadow root or restyle its native
light-DOM frame. Preference changes do not animate corners or padding.

## Multiline

`multiline` makes the field a text area: the same labels, controlled value, selection, validation, reset and form participation across whole rows.

```html
<label for="description">Description</label>
<ds-input multiline id="description" name="description" rows="3" required></ds-input>
```

`rows` sets the starting height in 20px rows, scaled by `--ds-sf`. `auto-grow` grows and shrinks with the content up to `max-rows` (default 10), then scrolls; it follows width, surface scale and loaded-font changes, so a product keeps no height measurements or resize handlers of its own. Without it, the field can be resized vertically. `wrap` accepts `soft`, `hard` or `off`. Enter inserts a newline and does not activate the surrounding form; a product's keyboard handler may implement a deliberate send action and cancel the event. The default `field` variant uses the standard control treatment; `variant="plain"` removes the field background and border for an inline editor. `--ds-textarea-height` and `--ds-textarea-padding` configure the field through public tokens, and automatic growth takes ownership of height. In React, `<ds-input multiline rows={3} auto-grow max-rows={8} />`.

## Slider

A slider is a native `<input type="range">` with the class `ds-range` from `controls.css`. The browser supplies its keys, form value and accessible role.

```html
<label for="volume">Volume</label>
<input class="ds-range" id="volume" type="range" min="0" max="100" value="60">
```

`--ds-range-width` sets its width, eight squares by default. `--ds-range-track` and `--ds-range-thumb` set its colours, and `--ds-range-thumb-width` the width of the part to drag. The `ds-range` element is something else: a [Range chart](/2-core/chart/).

See the [Text input reference](/2-core/input-reference/) for attributes, surface scale and its own tokens.
