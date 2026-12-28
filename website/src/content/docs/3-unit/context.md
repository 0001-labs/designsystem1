---
title: Context menu
description: "The menu that opens where the pointer is, and the bar over what is selected, in the gap face."
---

`ds-context` is the menu that opens where the pointer is: a right click, the
Context Menu key or Shift+F10, or a touch held half a second on the element
`for` names (or `trigger`). It opens at the pointer, or at the control's foot
from the keyboard, and keeps the menu engine's keyboard, typeahead, nested menus
and focus. A menu that opens from a button is a [Select](/3-unit/select/).

```html
<ul id="notes">…</ul>
<ds-context for="notes" aria-label="Note actions">
  <button role="menuitem">Rename<ds-icon type="pen"></ds-icon></button>
  <button role="menuitem">Duplicate</button>
  <hr data-ds-menu-separator>
  <button role="menuitem" data-danger>Delete</button>
</ds-context>
```

## Design examples

<doc-component-example example="context-notes"></doc-component-example>

## The gap face

Context wears the face Ezo drew for its notes and board items. Each row is
black with white words in both themes, as Ezo's menus always were: in dark mode
the slate, darker than the page. Rows stand a pixel apart and groups two: an
`hr data-ds-menu-separator` between groups is a gap, never a line, and the page
shows through every gap, because the rows carry the colour and the frame only
cuts the outer silhouette with rounded corners. A group left empty leaves no
gap: a separator first, last or after another is quiet.

Every row is 19px with the pixel under it, a square's pitch, its words and the
icon at its end centred in its height. A row the pointer rests on lightens, the
keyboard's focus rings it in the focus colour, a disabled row is dimmed, and a
danger row (`data-danger`, or `ds-button danger`) is red on either fill. Its
width is its content's, from four squares to sixteen (`--ds-menu-width` sets
one). Tokens: `--ds-context-fill`, `--ds-context-ink`, `--ds-context-hover`,
`--ds-context-danger`, `--ds-context-refused` and `--ds-context-radius`.

## The bar

`bar` lays the same rows side by side: the context bar that stands over what
is selected, words in a text or a thing on a board. It is one row high, its
cells a pixel apart and groups two, the page showing through, the outer corners
rounded as one silhouette. A cell holding only an icon is one square (19px with
the pixel beside it), the icon in its middle; give it an `aria-label`. A cell
with words is 4px in, everything centred in its height. The bar is as long as its cells.

`openOver(rect)` centres it over the rectangle (the selection's
`getBoundingClientRect()`, or an element) and leaves 4px above the square the
words stand in, below them when there is no room above, and keeps it inside the
window. A page that places its own bar or a card of comments uses the same
measures, `barOverWords` and `cardByWords` from `ds1/1-root/grid-place`: the
card stands on the grid's lines, never between them. It opens
without taking the focus, so the writing keeps its caret; a press outside it or
Escape closes it, and the page opens it again over the next selection. Its
rows are a menu laid out across (`aria-orientation="horizontal"`): ← and →
move between them, in the reading direction. Give its rows `data-keep-open`
when choosing one should leave it standing.

```html
<ds-context bar aria-label="Format">
  <button role="menuitem" aria-label="Bold" data-keep-open><ds-icon type="bold"></ds-icon></button>
  <button role="menuitem" aria-label="Italic" data-keep-open><ds-icon type="italic"></ds-icon></button>
  <hr data-ds-menu-separator>
  <button role="menuitem">Text<ds-icon type="chevron-down"></ds-icon></button>
</ds-context>
<script type="module">
  const bar = document.querySelector("ds-context[bar]");
  document.addEventListener("selectionchange", () => {
    const selection = getSelection();
    if (selection.isCollapsed) bar.open = false;
    else bar.openOver(selection.getRangeAt(0).getBoundingClientRect());
  });
</script>
```

<doc-component-example example="context-bar"></doc-component-example>

Without Lit, `.ds-context.ds-context--bar` draws the same bar on a native menu,
with `ds-context__item--icon` on a cell holding only an icon; the page places
it.

## Choosing, waiting and refusing

Choosing a row closes the menu after the row's own handlers ran, unless the row
says `data-keep-open` (a colour that cycles in place) or a handler prevented its
click.

While a chosen change is awaited, set `pending`: every free row is held
(`aria-disabled`, the wait cursor), the menu says `aria-busy`, and neither a
choice, Escape nor a press outside closes it. Clearing `pending` frees only the
rows it held. A change that was refused is never silent: `refuse(row)` turns
that row red for a moment (1.4 seconds), beside the product's own message.

## Long lists

For a long or changing list keep one menu: name the list with `for` and mark
its rows with `context-selector`. DS1 delegates the gestures to the row under
the pointer, including rows added later; `ds-menu-toggle` carries the actual
row as `detail.trigger` and the point as `detail.point`, and focus returns to
that row. Give each row its own accessible name. A plain left click stays the
row's; the click that follows a completed long press is consumed.

A mouse right press stays bound to its initiating row when layout settles
before the browser dispatches `contextmenu`. Its native composed path is
retained after dispatch for delegated controls, including controls inside
shadow roots. If the initiating row is removed, the gesture is cancelled;
it never opens an action on the row that moved beneath the pointer.

`openAt({ x, y }, control)` opens it from elsewhere (a title's own gesture, a
shortcut); `trigger-mode` is always `context`. For a gesture on a surface that
opens something else, `bindContextMenuTrigger` from `ds1/3-unit/context-trigger`
owns the same right click, keys and 500ms touch hold (`LONG_PRESS`).

## React

React uses the element directly. The element owns the face, gestures, focus and placement; the product owns the rows and what they do. Register `ds-context` in the browser before mounting it.

```tsx
import "@0001-labs/design-system-1/ds1/3-unit/ds-context";

<ul id="notes">
  <li>{note.title}</li>
</ul>
<ds-context for="notes" aria-label="Note actions">
  <button role="menuitem" onClick={rename}>Rename</button>
  <hr data-ds-menu-separator />
  <button role="menuitem" data-danger onClick={remove}>Delete</button>
</ds-context>
```

For a bar over a selection, set `bar` and call `openOver(rect)` through a ref.

On iPhone and iPad it is `.ds1ContextMenu { DS1ContextItem("Rename") { } }` on the row, or `DS1ContextButton` for a button that opens one. Put `.ds1ContextHost()` once at the root. `DS1ContextSeparator()` starts a new group, `danger: true` marks a deletion, and `keepsOpen: true` leaves the menu up.
