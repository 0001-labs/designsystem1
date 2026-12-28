---
title: Flair reference
description: Details and options for Flair, to look up after reading the guide.
---

Read the [Flair](/extensions/flair/) guide first.

## Parts of a letter's motion

`motion` takes one or more parts, separated by commas. A part is two words: a drive, which says when a letter moves, and a move, which says how. The parts of one letter add together.

| Drive | When the letter moves |
| --- | --- |
| `enter` | Once, when the word comes into view, one letter after another |
| `point` | While the pointer is near, and further when pressed |
| `touch` | Each time the pointer crosses the letter |
| `wave` | All the time, travelling through the word |

| Move | How it moves |
| --- | --- |
| `fall` | Comes down from above the line, fading in, and bounces |
| `hop` | Jumps up from the line and lands |
| `lift` | Rises and sinks around the line |
| `squash` | Presses down and grows wider |
| `stretch` | Grows taller from the line |
| `lean` | Slants to one side |
| `sway` | Rocks on its foot |

<doc-flair-example motion="wave lift, point squash" text="Afloat"></doc-flair-example>

```html
<ds-flair motion="wave lift, point squash">Afloat</ds-flair>
```

<doc-flair-example motion="enter stretch, touch sway" order="out" text="Spring"></doc-flair-example>

```html
<ds-flair motion="enter stretch, touch sway" order="out">Spring</ds-flair>
```

<doc-flair-example motion="wave lean, touch hop" order="back" text="Breeze"></doc-flair-example>

```html
<ds-flair motion="wave lean, touch hop" order="back">Breeze</ds-flair>
```

`order` says which letter goes first: `along` the word, `back` from its end, `out` from the middle, `in` from both ends, or `mixed`.

## Parts of a grid piece

A grid piece is a rule, which says what the squares do, and a mark, which says what is drawn in each square. Write any of them next to a type, or without one, and the rest stay as they were.

| Rule | What the squares do |
| --- | --- |
| `spread` | Take the square beside them until the field is full, then clear |
| `life` | Live and die by their neighbours |
| `wave` | Light up as a front travels out from a point |
| `turn` | Turn a quarter, one after another from a centre |

| Mark | What a square draws |
| --- | --- |
| `square` | The whole square |
| `dot` | A filled circle that grows |
| `ring` | A circle line that grows |
| `arc` | Two quarter circles that join the sides |
| `slash` | A line from corner to corner |
| `cross` | Two lines that grow from the middle |
| `half` | Half the square, cut corner to corner |

`shape` is the form a wave, a turn or a spread travels in: `round`, `diamond`, `box`, `bar` across the rows, or `slant`. `law` says when a square of `life` is born and when it stays: `life`, `highlife`, `maze`, `seeds`, `coral`, `daynight` or `replicator`, or your own written as `B36/S23`, the neighbour counts for being born and for staying.

<doc-flair-example grid rule="wave" shape="diamond" mark="dot" colors="var(--ds-palette-sharp), var(--ds-palette-winning)"></doc-flair-example>

```html
<ds-flair-grid rule="wave" shape="diamond" mark="dot"></ds-flair-grid>
```

<doc-flair-example grid rule="life" law="maze" mark="cross"></doc-flair-example>

```html
<ds-flair-grid rule="life" law="maze" mark="cross"></ds-flair-grid>
```

<doc-flair-example grid rule="turn" mark="slash" shape="bar"></doc-flair-example>

```html
<ds-flair-grid rule="turn" mark="slash" shape="bar"></ds-flair-grid>
```

<doc-flair-example grid rule="spread" shape="slant" mark="half" colors="var(--ds-palette-tuned), var(--ds-palette-viridian), var(--ds-palette-orange)"></doc-flair-example>

```html
<ds-flair-grid rule="spread" shape="slant" mark="half"></ds-flair-grid>
```

## Seeds

Leave out the type and give a `seed`, any word or number. The seed picks the parts, and the same seed makes the same piece every time, so a site can keep one of its own. Another seed makes another piece.

<doc-flair-example seeds="2, 5, 6, 9, 13, north" text="Hello"></doc-flair-example>

<doc-flair-example grid seeds="3, 6, 8, 11, kiln, dune"></doc-flair-example>

```html
<ds-flair seed="north">Hello</ds-flair>
<ds-flair-grid seed="kiln"></ds-flair-grid>
```

What you write yourself is kept: a `motion` or an `order` on the letters, and any `rule`, `mark`, `shape` or `law` on the grid. The seed fills in the rest.
