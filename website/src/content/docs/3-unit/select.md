---
title: Select field
description: "Every menu that opens from a button: a field's choices, a button's actions, a list in place."
---

`ds-select` is every menu that opens from a button. Around a native `<select>`
it is a field and its list of choices; with entries of its own it is an action
menu opened from a button; with neither an opener nor a select it is a list in
place. One menu engine draws all three: whole squares, the keyboard, typeahead,
placement, nested menus and focus. A menu that opens where the pointer is, is a
[Context](/3-unit/context/).

## Design examples

<doc-component-example example="select-actions"></doc-component-example>

<doc-component-example example="select-field-list"></doc-component-example>

<doc-component-example example="select-print"></doc-component-example>

<doc-component-example example="select-sort"></doc-component-example>

<doc-component-example example="menu-recording"></doc-component-example>

## A field

```html
<label>Project
  <ds-select><select name="project" required>
    <option value="">Choose a project</option>
    <option value="alpha">Alpha</option>
    <option value="beta" data-details="Shared">Beta</option>
    <optgroup label="Archived">
      <option value="gamma" data-icon="archive">Gamma</option>
    </optgroup>
  </select></ds-select>
</label>
```

The native select keeps the value, labels, option groups, validation, FormData,
disabled fieldsets and reset. DS1 draws the field, one control (16px) high on the lower sixteen of its square, hugging its options with a chevron at the end
by default (layout can set the host width), and in place of the platform's
picker its own list: one square a choice, the chosen one checked and focused on
opening, groups headed by their `<optgroup>` label, half a square below the
field and as wide as it in whole squares (`--ds-select-list-width` widens it).
A press anywhere on the field opens it; so do Arrow Down and Up, Enter, Space,
F4 and Alt+Arrow on the focused select. Typing a name finds it; Escape or a
press outside closes it, and focus returns to the select. Choosing sets the
select's value and sends `input` and `change`, so forms and frameworks see an
ordinary change.

An option may carry more on its row, all on the sixteen:

- `data-details`: muted words after the name, as Link's lists show a workspace's members;
- `data-shortcut`: a shortcut written once, `mod+k`, shown as the platform writes it (⌘K, Ctrl+K);
- `data-icon`: a library icon on the row's first square.

`native` keeps the platform's own picker. A `multiple` select, or one with
`size` above 1, stays a native list, one square a visible row (four for
`multiple`).

### Compact and colour choices

Sizing modes are called **fill** and **hug**. Select fields always use **hug**; **fill** is not supported. Their width cannot stretch to fill a row; `fit` remains a compatibility alias. `chip` uses the shared 16px control height
and quiet button face; `primary` gives a chip the accent. For a colour category,
pass `swatch` a CSS colour: DS1 draws its `ds-swatch` in a one-square control.

```html
<ds-select fit chip primary><select aria-label="Sort direction">
  <option value="asc">Ascending</option><option value="desc">Descending</option>
</select></ds-select>
```

## A menu from a button

Without a select, `ds-select` is the menu a button opens. Name the button with
`for`, as `<label for>` names its field (or set `trigger` to the element):

```html
<ds-button id="more" icon aria-label="More"><ds-icon type="more"></ds-icon></ds-button>
<ds-select for="more" aria-label="Recording actions">
  <ds-button menu-item role="menuitem"><ds-icon type="download"></ds-icon>Download</ds-button>
  <ds-button menu-item role="menuitem">Duplicate</ds-button>
  <hr data-ds-menu-separator>
  <ds-text data-ds-menu-label tone="muted" literal>Danger</ds-text>
  <ds-button menu-item role="menuitem" danger>Delete</ds-button>
</ds-select>
```

It is a menu (`role="menu"`) unless told otherwise, floats in the browser's
popover layer half a square from its button, flips above when there is more
room, and stays inside the visible screen, all on whole squares. The button gets
`aria-haspopup`, `aria-expanded` and `aria-controls`. A click opens and closes
it; Arrow Down opens at the first entry (or the checked one) and Arrow Up at the
last. Arrows move between entries and skip disabled and hidden ones, Home and
End jump, typing finds an entry (repeated letters cycle), Escape closes only the
top menu, Tab leaves it, and focus returns to the button.

Choosing an entry closes the menu after the entry's own handlers ran, unless
the entry says `data-keep-open` (a colour that cycles in place) or a handler
prevented its click. The cancelable events are the engine's: `ds-menu-toggle`
(`detail.open`), `ds-menu-close` (`detail.reason`: `escape`, `outside`,
`select`, `back`, `parent`) and `ds-menu-close-focus`.

The menu stands on whole squares: its line and the padding inside it make half
a square on each side, so n entries are n + 1 squares high, and every entry is
one square high whatever button styles surround it. A separator takes one
square with its line. `compact` entries are filled rows on a square's pitch,
19px with the 1px between them. `hover` opens it while the pointer rests on its
button (a breadcrumb), with a grace across the half-square gap; a button that
is a link (`a href` or `ds-button href`) then follows its link when pressed, and
the arrow keys open the menu. `columns` makes
a small grid of one-square cells with two-dimensional arrows (a palette;
`data-ds-menu-row` for a full-width action, `data-ds-menu-start` to start a
section).

A nested menu is another `ds-select` inside it with `trigger-mode="submenu"`
and its row as `trigger`: it opens beside the row, with hover, the forward and
back arrows, and its own Escape.

For suggestions under a field (a mention, a token), set `controller` to the
field and `activeId` to the chosen option: arrows request the next option with
`ds-menu-active` while focus stays in the field.

## React

React uses the elements directly. Around a native select, `ds-select` is a field and the select's own props, children and ref stay on the native element:

```tsx
import "@0001-labs/design-system-1/ds1/3-unit/ds-select";

<ds-select>
  <select name="project" value={project} onChange={event => setProject(event.currentTarget.value)}>
    <option value="alpha">Alpha</option>
    <option value="beta" data-details="Shared">Beta</option>
  </select>
</ds-select>
```

As a menu, name the opener with `for` and write the entries as children, each entry's handler on the entry:

```tsx
<ds-button id="more" icon aria-label="More"><ds-icon type="more" /></ds-button>
<ds-select for="more" aria-label="Recording actions">
  <ds-button menu-item role="menuitem" onClick={rename}>Rename</ds-button>
  <hr data-ds-menu-separator />
  <ds-button menu-item role="menuitem" danger onClick={remove}>Delete</ds-button>
</ds-select>
```

Register `ds-select` in the browser before hydrating. Remove product select styles, overlay positioning, keyboard listeners and duplicate arrows when moving to Select. Keep data and callbacks in the product, and check required validation, controlled changes, labels, reset, keyboard choices and disabled state on light and dark paper, at the product's scale and at phone width.

<doc-constraint-list component="ds-select"></doc-constraint-list>

On mobile, an ordinary anchored list centres horizontally on its trigger and
stands 4 CSS pixels below it. Its rows and width retain their grid measures.
At an edge the list shifts inside the safe area; if below cannot fit and above
has more room it opens 4px above, otherwise it scrolls in the available height.
Context menus, explicit side/top placement and submenus retain their own rules.
