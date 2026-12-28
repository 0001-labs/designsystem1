---
title: Action menu
description: The engine under Select and Context, which draws entries on squares and handles their keys, placing and closing.
---

`ds-menu` is the engine that [Select](/3-unit/select/) and [Context](/3-unit/context/) are built on. It draws a column of entries, one square each, moves through them with the keyboard, places itself by an anchor and closes when it should. Use Select for a menu from a button or a field, and Context for a menu where the pointer is. Reach for `ds-menu` itself for a list of choices under a field, or when a product decides for itself what a choice does.

## Design examples

<doc-component-example example="menu-recording"></doc-component-example>

## Try it

<doc-component-example example="menu"></doc-component-example>

<doc-component-example example="menu-floating"></doc-component-example>

```html
<ds-button id="recording-actions" secondary>Actions</ds-button>
<ds-menu floating for="recording-actions" role="menu" aria-label="Recording actions">
  <ds-button menu-item role="menuitem">Download</ds-button>
  <ds-button menu-item role="menuitem">Duplicate</ds-button>
  <ds-button menu-item role="menuitem">Archive</ds-button>
</ds-menu>
```

## Entries

An entry is a shared `ds-button` or `ds-file-picker`, a native `button` or `a`, or any element with the role `option`, `menuitem`, `menuitemradio` or `menuitemcheckbox`. Keyboard movement reads only those roles, so give every entry one. A `ds-button` entry takes the focus itself (`control="host"`, set by the menu), unless it is a link. The menu is a `listbox` unless its `role` says otherwise; use `menu` for actions.

Every entry is one square high, whatever button styles surround it. Between the entries there is nothing. A frame of half a square stands round them, its 1px line inside that half square, so n entries are n + 1 squares high. There is no shadow. A menu in place is at least eight squares wide and at most sixteen high, and scrolls past that.

| Mark | On | What it does |
| --- | --- | --- |
| `data-ds-menu-separator` | An `hr` | A line, one square with the line. |
| `data-ds-menu-label` | Words | A muted label on one square. |
| `data-text-value` | An entry | The words typing searches, in place of its own. |
| `data-ds-menu-row` | An entry in a grid | Takes the grid's whole width, as an action. |
| `data-ds-menu-start` | An entry in a grid | Starts a new section at the first column. |

`compact` draws filled rows with no frame, 19px with the 1px between them, a square's pitch. `columns` draws a small grid of one-square cells, for a palette.

## Floating

`floating` puts the menu in the browser's popover layer, over the page. `open` shows it. Without `floating` the menu stands in the page and `open` means nothing.

A menu opens from the button `for` names, an id in the same document or shadow root. `trigger` sets the element from a script and wins when both are set. The opener gets `aria-haspopup`, `aria-expanded` and, when the menu has an id, `aria-controls`, and gets its own values back when the opener changes.

`trigger-mode` says how it opens.

| Mode | How it opens |
| --- | --- |
| `click` | A press on the trigger, or Arrow Down and Arrow Up on it. The default. |
| `context` | A right click, the Context Menu key or Shift+F10, or a touch held for half a second, at that point. `context-selector` lets one container serve many rows. |
| `submenu` | Beside its row: a press, hover, the forward arrow, Enter or Space. |
| `manual` | Only from a script, with `open` or `openAt()`. |

`hover` opens a menu when a mouse or pen enters the trigger. If a page change puts the trigger beneath a stationary pointer, the menu stays closed until the pointer leaves and enters again. A click, tap or arrow key works immediately. When the pointer leaves, the menu waits 180ms to let you cross the gap. It stays open while focus is inside. A link trigger follows its link when pressed.

A menu stands half a square from its anchor, by default below it. `placement` asks for `top`, `right` or `left`. It flips when its side lacks the room and the other has more, and it stays on the visible screen. Its height and the room it takes round down to whole squares. Its width is `--ds-menu-width`, or else the anchor's width rounded up to whole squares and at least four. A `context`, `submenu` or `manual` menu is eight squares wide. `data-ds-hug` makes a menu as wide as its words instead, rounded up to whole squares.

## Keyboard

| Key | What it does |
| --- | --- |
| Arrow Down, Arrow Up | Move between entries, skipping disabled and hidden ones and wrapping at the ends. On the trigger they open the menu, at the checked entry or else the first or the last. |
| Arrow Left, Arrow Right | In a grid, move between cells. With `aria-orientation="horizontal"`, in the reading direction. |
| Home, End | Go to the first or the last enabled entry. |
| A letter | Finds an entry by its first letters; repeating one letter cycles through them. |
| Enter, Space | Press the entry, as any button. |
| Escape, Tab | Close the menu. |

Keys typed into a field inside the menu stay with the field. In a grid, Arrow Down and Arrow Up keep their column across short rows and full-width actions.

## Accessibility

Give the menu an `aria-label` unless a visible label names it. Hover opening never moves focus; every other opening moves it into the menu, unless a `controller` holds it. In a `role="menu"` a mouse moving over an entry focuses it. Set the `focusOnOpen` property to false to show a menu open without taking the reader's focus, as an example beside the page does. Disabled entries stay in the list and the arrows skip them. In a floating menu one entry holds the Tab stop at a time.

See the [Action menu reference](/3-unit/menu-reference/) for closing, suggestions under a field and API.
