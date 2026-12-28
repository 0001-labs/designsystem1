---
title: Flair
description: Letters and grid pieces built from small parts of motion, to use ready, to combine, or to generate from a seed.
---

Flair sets a word in motion, and plays small pieces on the grid. Each letter has weight: it falls, lands, gets pushed and springs back. Each square of a grid piece follows one simple rule, and the picture comes from many of them. Use it on one headline or one band of a site, where a little play helps the page be remembered. Apps stay still.

Every piece is built from a few small parts. Take a ready type, [combine the parts](/extensions/flair-reference/#parts-of-a-letters-motion) yourself, or give a [seed](/extensions/flair-reference/#seeds) and let it pick them, so two sites need not move the same way.

Flair is an open-source, opt-in extension. Import `@0001-labs/design-system-1/extensions/flair`. The core bundle does not load it.

```html
<h1><ds-flair type="drop">Good morning</ds-flair></h1>
```

The words stay ordinary text. They are read aloud once, and they show as written before the script loads. The letters take the font, size and colour around them.

| Type | What the letters do |
| --- | --- |
| [Drop](#drop) | Fall onto the line one after another and bounce |
| [Pile](#pile) | Fall to the floor of their box, roll and stack |
| [Squash](#squash) | Press down under the pointer and spring back |
| [Wave](#wave) | Stretch up from the line in a travelling wave |

| Grid type | What the squares do |
| --- | --- |
| [Grow](#grow) | Colours spread from a few seeds until the field is full |
| [Life](#life) | Squares live and die by their neighbours |
| [Ripple](#ripple) | Rings travel outwards from a point |
| [Tiles](#tiles) | Curved tiles turn a quarter and join into new paths |

## Drop

<doc-flair-example type="drop" text="Good morning"></doc-flair-example>

The letters fall from above the line when the word comes into view, one after another, and each lands upright. Point at a letter and it hops. Its parts are `enter fall, touch hop`.

```html
<ds-flair type="drop">Good morning</ds-flair>
```

## Pile

<doc-flair-example type="pile" text="Play with these" colors="var(--ds-palette-tuned), var(--ds-palette-winning), var(--ds-palette-viridian), var(--ds-palette-sharp)"></doc-flair-example>

The word is set at the top of its box, then the letters let go and fall to the floor, where they roll and stack. Move the pointer through them to push them around, and press to toss them into the air.

The box is ten squares high. Set `--ds-flair-height` for another height, and give the element the same height in the page's own stylesheet so nothing moves when the script loads. `colors` takes a list of colours, separated by commas, and the letters take them in turn.

```html
<ds-flair type="pile" colors="var(--ds-palette-tuned), var(--ds-palette-winning)">Play with these</ds-flair>
```

## Squash

<doc-flair-example type="squash" text="Press here"></doc-flair-example>

The letters under the pointer press down towards the line and grow a little wider, as if they were soft. They spring back past their height and settle. Pressing pushes deeper. Its part is `point squash`.

```html
<ds-flair type="squash">Press here</ds-flair>
```

## Wave

<doc-flair-example type="wave" text="Swell"></doc-flair-example>

Each letter stretches up from the line and back, a little after the one before it, so a wave travels through the word for as long as it is on screen. Its part is `wave stretch`.

```html
<ds-flair type="wave">Swell</ds-flair>
```

## On the grid

`ds-flair-grid` draws on squares of the same 20px measure as everything else, so a piece lines up with the grid of the page it sits on. It fills the box you give it with whole squares. It is ten squares high unless `--ds-flair-height` says otherwise, and `--ds-flair-square` sets another square size.

A grid piece is decoration: it carries no words and is left out of what is read aloud. It draws in the text colour around it, in four strengths, or in the `colors` you list.

### Grow

<doc-flair-example grid type="grow" colors="var(--ds-palette-tuned), var(--ds-palette-winning), var(--ds-palette-viridian), var(--ds-palette-orange)"></doc-flair-example>

A few seeds each take the square beside them, again and again, until the colours meet and the field is full. Then it clears the same way and starts over with new seeds. Move the pointer across to paint squares of your own, which spread too.

```html
<ds-flair-grid type="grow" colors="var(--ds-palette-tuned), var(--ds-palette-winning)"></ds-flair-grid>
```

### Life

<doc-flair-example grid type="life"></doc-flair-example>

Every square looks at the eight around it: with three neighbours it comes alive, with two it stays as it is, otherwise it empties. Newborn squares are drawn lighter. Touch the field and a glider sets off from there. When the field comes to a stop it seeds itself again.

```html
<ds-flair-grid type="life"></ds-flair-grid>
```

### Ripple

<doc-flair-example grid type="ripple" colors="var(--ds-palette-sharp), var(--ds-palette-winning)"></doc-flair-example>

A ring of squares travels out from a point and fades as it goes. One starts by itself every few seconds, and every square the pointer enters starts another.

```html
<ds-flair-grid type="ripple"></ds-flair-grid>
```

### Tiles

<doc-flair-example grid type="tiles"></doc-flair-example>

Each square holds two quarter circles that join its sides, so the tiles link into long wandering paths. A sweep of tiles turns a quarter, one after another from a centre, and the paths join up differently. Pointing turns the tiles nearby.

```html
<ds-flair-grid type="tiles"></ds-flair-grid>
```

## How it moves

Flair moves letters with transform and fades them with opacity, as [motion.transform-opacity](/1-root/constraints/#motion.transform-opacity) asks, so the page around the word never shifts. The letters are simulated in steps of 1/120 second, which keeps the same weight on every display.

Nothing runs while a piece is off screen, and the letters stop once they rest. With reduced motion turned on, a word stays set as plain text and a grid piece shows one still picture.

A pile is the one place where letters tilt. Everything else in Design system 1 stays upright.

See the [Flair reference](/extensions/flair-reference/) for parts of a letter's motion, parts of a grid piece and seeds.
