---
title: Accordion
description: A native details and summary disclosure, its summary one square at the start with the library's chevron at its end.
---

A native details and summary disclosure. The summary is a row one square high: its words at the start on the sixteen, the library's `chevron-down` (16px, in the title grey) at its end, turned over while open. The pointer fills the row 4px past its words and chevron, keyboard focus rings it, and the details start on the square below, a line to a square.

| Measure | Size |
| --- | --- |
| The summary | One square high, the words 4px from the fill's edge, standing where the details' words start. |
| The chevron | `chevron-down`, 16px, on the sixteen at the end; it turns over in transform alone (none with reduced motion). |
| The details | From the square below the summary, every line one square; wrapping text is a paragraph, never a row one square high. |
| The width | Twelve squares (`--ds-accordion-width`). |

## Design examples

<doc-component-example example="accordion-visit"></doc-component-example>

<doc-component-example example="accordion-record"></doc-component-example>

## Try it

<doc-component-example example="accordion"></doc-component-example>

## Attributes and slots

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `summary` | string | Empty | The summary text or translation key. |
| `details` | string | Empty | Detail text when no named-slot content is supplied. |
| `icon` | string | `chevron-down` | The icon at the summary's end. `plus` turns to a close when open, for long lists of questions. |
| `literal` | boolean | false | The summary and details are what someone wrote, such as a template's name: shown as they stand and never translated. |
| `open` | boolean | false | Initially expands the disclosure. |

Without `literal`, `summary` and `details` are translation keys, as in [Text](/2-core/text/):

```html
<ds-accordion literal summary="Ideas for spring" details="Plant the bulbs in October"></ds-accordion>
```

For rich detail content, use `slot="details"` as in the example; for a summary of its own, `slot="summary"`, whose words stay editable where `summary` is an attribute. A library sizes the row through the parts `summary`, `row` and `details`. The summary can be activated with the pointer, Enter or Space. Native `<details>` owns opening and closing.

[Row](/3-unit/row/) · [Text](/2-core/text/)

## Controlled sections

With `control="slotted"` the product supplies the trigger, the details and optional actions, and decides whether a request to open is accepted. Put a native button in the `trigger` slot and the content in `details`. Actions sit beside the trigger, outside its button, and wrap below it on narrow surfaces. They remain available while details are collapsed. Use shared Button components for those actions.

```html
<ds-accordion control="slotted">
  <span slot="trigger"><button type="button">Delivery</button></span>
  <ds-button slot="actions" secondary>Edit</ds-button>
  <div slot="details" hidden>Ships within three days.</div>
</ds-accordion>
```

Both the native summary and a slotted trigger send the cancelable `ds-accordion-toggle` with `{ open }`, the state it asks for. Cancel it to keep the section as it is, and set `open` once the product accepts. DS1 owns visibility, `aria-expanded`, and focus return on collapse.
