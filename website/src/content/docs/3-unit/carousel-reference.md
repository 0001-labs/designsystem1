---
title: Content carousel reference
description: Details and options for Content carousel, to look up after reading the guide.
---

Read the [Content carousel](/3-unit/carousel/) guide first.

## API

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | string | The shared word "Carousel" | The region's name. |
| `literal` | boolean | `false` | Show `label` as written, never looked up. |
| `current` | number | `0` | The slide in view, from 0. |
| `buttons` | boolean | `false` | Previous and next buttons beside the dots. |
| `no-dots` | boolean | `false` | Leave the dots out. |
| `no-drag` | boolean | `false` | Leave mouse-drag panning to the caller, for example while reordering slides. Native scrolling, dots and buttons still work. |
| `end` | boolean | `false` | Draw the last dot as an end marker. |
| `slide-width` | number or `auto` | The carousel's width | Each slide's width in whole squares; `auto` for slides of their own width. |
| `gap` | number | `1` | Whole squares between slides. |
| `bleed` | `none`, `end`, `both` | `none` | How far a strip runs past its box. |
| `loop` | boolean | `false` | Hold the slides three times over, without an end. |
| `autoplay` | empty or milliseconds | Off | Move on by itself, with a pause button. |
| `free` | boolean | `false` | Slide freely, without stopping at slides. |

| Event | Detail | What it means |
| --- | --- | --- |
| `change` | `{ index, previous }` | A person moved to another slide. |

| Part | What it is |
| --- | --- |
| `track` | The scroller holding the slides. |
| `controls` | The row of buttons and dots. |
| `previous`, `next`, `pause` | The buttons. |
| `dots` | The [page dots](/2-core/progress/#dots). |

## Measures

Slides are the carousel's width or whole squares wide, a whole number of squares apart. The controls stand one square below the track, a row one square high starting at its edge: each button in a one-square cell (the icon button is one control high), each dot one square. A carousel of one slide has no controls. Snapping is mandatory, one slide to a stop.

`--ds-carousel-slide` and `--ds-carousel-gap` hold the widths, for a product that sets them for a narrower screen, such as the column less two squares so the next slide shows at the edge.

## React

React uses the element directly, with the slides in the light DOM and the region and its name in the markup. Register `ds-carousel` in the browser before hydration.

```tsx
import "@0001-labs/design-system-1/ds1/3-unit/ds-carousel";

<ds-carousel label={t("Colours")} slide-width="12" buttons
  onChange={event => setColour(event.detail.index)}>
  {colours.map(colour => <Card key={colour.key} colour={colour} />)}
</ds-carousel>
```
