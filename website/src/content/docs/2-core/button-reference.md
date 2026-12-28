---
title: Standard button reference
description: Details and options for Standard button, to look up after reading the guide.
---

Read the [Standard button](/2-core/button/) guide first.

## Attributes

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `primary` | boolean | false | Accent background. |
| `secondary` | boolean | false | Quiet background. |
| `disabled` | boolean | false | Disables the inner button and its action; a link loses its destination. |
| `fixed` | boolean | false | Four-square width instead of hugging the label. |
| `wide` | boolean | false | Eight-square width. |
| `fit` | boolean | false | Explicit alias for the default label-hugging width. |
| `text` | string | Empty | Translation key; otherwise use slot content. |
| `label` | string | Empty | The control's accessible name, as given, when the face alone does not say what the button does (a value or a number). Pass words already in the page's language. |
| `href` | string | Empty | Makes the face a real link (`<a>`) to this address. |
| `target` | string | Empty | The link's target. |
| `rel` | string | Empty | The link's `rel`; a new tab gets `noopener noreferrer` without it. |
| `blank` | boolean | false | Opens `href` in a new tab (`target="_blank"`). |

`variant="primary"` is not supported. Use `<ds-button primary>`.

## Split mode

A compact group for views, frame choices or repeated actions such as back,
today and next. The chosen segment carries the accent. Only the outside
corners take the current shape; interior joins stay square.

<doc-component-example example="split"></doc-component-example>

```html
<ds-button split aria-label="View" options="day:Day,week:Week,month:Month" value="week"></ds-button>
<ds-button split actions aria-label="Date" options="back:@left:Back,today:Today,next:@right:Next"></ds-button>
<ds-button split actions plain aria-label="Date" options="back:@left:Back,today:Today,next:@right:Next"></ds-button>
```

## Its own tokens

`--ds-button-size` (the face's height), `--ds-button-padding-size` (its side padding on a filled face), `--ds-button-corner-size`, `--ds-button-text-size`, `--ds-button-inline-size` (unset hugs the label, `100%` fills, a length is fixed), `--ds-button-primary-fill`, `--ds-button-primary-text` and `--ds-button-secondary-fill`. They are unset by default: each face reads its token first and falls back to its own measure, so a page that sets none draws exactly as before. Lengths are unscaled pixels, multiplied by the surface scale (`--ds-sf`) where the component is drawn. Design system 1's component editor sets them live for every page that links the base sheet; a page can also set them itself. Icon and square buttons, menu entries, tabs and split runs keep their own measures and follow only the colours; `fixed` and `wide` keep their widths, and a context that sets `--ds-button-height` or `--ds-button-width` keeps its own.

<doc-constraint-list component="ds-button"></doc-constraint-list>
