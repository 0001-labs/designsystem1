---
title: One frame
description: "The rules every app and site on Design system 1 follows so they look like one family: the same header, only the library's tokens, arrows in Inter, and an ID-1 code on every component, held by a check each product runs."
---

A family of apps looks like one when each of them stands in the same frame, draws with the same tokens and names its parts the same way. These are the rules, and `ds1-check` holds the ones a script can see.

## Header and navigation

- An app with a few destinations can use [a row of views](/4-page/header/#a-row-of-views).
- An app with a sidebar stands in [App frame](/4-page/app/): its name in an [App switch](/4-page/app-switch/) at the start of the bar, what it puts after the name (a breadcrumb, place tabs, a search) in `slot="bar"`, its actions at the end, and its places in a [Sidebar](/3-unit/sidebar/) in `slot="nav"`.
- A site uses [Header](/4-page/header/), with the same App switch in its `brand` slot when it belongs to a family, and [Footer](/4-page/footer/).
- A product never writes its own `<header>`, `<nav>` or `<footer>`. What the frame cannot do yet is added here first.

## Styles and tokens

- Colours are the semantic tokens (`--ds-text-color`, `--ds-paper`, `--ds-border-color`, `--ds-accent-color` and the rest), never a hex value.
- Type is `--ds-typeface-*` and `--ds-type-size-*`, measures are whole squares (`--ds-1` to `--ds-20`, `--ds-unit`).
- A product never redefines a `--ds-*` token; a look of its own is a design, made of the public appearance tokens.

## Arrows

Arrows are always drawn in Inter, never in the condensed, serif or display face around them. Every typeface token starts with the `"Inter Arrows"` face, so text set in a token is safe. A product that writes a font stack of its own starts it with `"Inter Arrows"`, and a native app sets arrows with `DS1Font`'s arrow face.

## ID-1 codes

Every component carries its ID-1 code. `define` gives each `ds-*` element `data-id1="DS co…"` from the library's `.id`, read through the generated `component-ids.ts`. A product's own component carries its own code from the product's `.id`, as `data-id1` or `static id1`, and a code a product sets is never overwritten.

## The check

Each product runs `ds1-check` from its folder as part of its own check. It fails when the library is not installed at an exact npm version or a native project points at the library's source folder, and it keeps a baseline in `ds1-check.json` that may only shrink: colour and pixel values, font sizes, own and overridden tokens, native controls outside a Design system 1 control, own page chrome, font stacks without Inter Arrows and arrows outside them. The count of ID-1 codes may only grow. `ds1-check --update` writes the baseline once drift is removed.
