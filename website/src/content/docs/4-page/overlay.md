---
title: Overlay
description: "Everything that stands over the page, one component with a type: a modal, a sheet, a drawer, a popover or the whole screen."
---

An overlay is anything that stands over the page. Design system 1 draws them all
with one component, `ds-overlay`, and a `type` that says which it is:

| `type` | What it is | Where it stands |
|---|---|---|
| `modal` (the default) | A question or a task that holds the page | In the centre, 20 squares wide |
| `sheet` | A phone's first choice for the same | From the foot of the screen, up to 32 squares wide |
| `drawer` | A panel beside a list, a detail or settings | At the `side` `end` (the default) or `start`, the screen's height, 16 squares wide |
| `detail` | Responsive details, access or settings | A drawer on desktop; a bottom sheet at widths up to 768px |
| `popover` | A small panel at a point | At `anchor`, kept inside the visible screen |
| `screen` | Folded navigation, a document viewer | Over the whole screen |

`ds-overlay` owns the behaviour and the look around a light-DOM `<dialog>`, so
labels, descriptions and form controls stay in one tree. A modal, a sheet, a
drawer and a screen open with `showModal()`: the browser supplies the top layer
and the inert page behind. A popover, and any type with `non-modal`, opens with
`show()` and leaves the page live.

```html
<ds-overlay open>
  <dialog aria-labelledby="example-title">
    <h2 id="example-title" data-ds-overlay="title">Example</h2>
    <button type="button" data-ds-overlay-dismiss>Close</button>
  </dialog>
</ds-overlay>
```

For a single question, use `confirm()`, `prompt()` and
`alert()` from the `1-root/feedback`: they answer with a
promise and are drawn as modals on the same native frame. Never the browser's own.

Set the host's `open` property to open or close it. `closeOnEscape` and
`closeOnBackdrop` default to true. The cancelable `ds-close-request` event has
a `detail.reason` of `escape`, `backdrop`, `outside`, `button`, `native` or `swipe`. Prevent its
default action when the application must decide whether closing is allowed.
Nested overlays retain the background scroll lock until the last one closes.
The lock fixes the body at its current offset, then restores its original inline
styles and scroll position, including when an underlying overlay closes first.

## Design examples

<doc-component-example example="dialog-proof"></doc-component-example>

## Sheets and drawers

Phones take a sheet first; a panel beside a list takes a drawer. The modal
behaviour is the same in each: the focus trap, Escape, the backdrop and the
scroll lock.

```html
<ds-overlay type="sheet">
  <dialog aria-labelledby="trade-title">
    <h2 id="trade-title" data-ds-overlay="title">Buy</h2>
  </dialog>
</ds-overlay>

<ds-overlay type="drawer" side="start">…</ds-overlay>
```

- **A sheet** is as wide as the screen up to 32 squares (`--ds-overlay-sheet-width`)
  and centred beyond that, as high as its content up to two squares below the
  top (`--ds-overlay-sheet-gap`), then it scrolls. It has no line at its foot;
  its line at the top is drawn inside its first square (`--ds-overlay-line`),
  so its rows stay on whole squares. A handle two squares wide and 4px high
  stands in the middle of that square, clear of the title, and stays there while
  the content scrolls; `--ds-overlay-handle: none` hides it,
  `--ds-overlay-handle-color` colours it.
- **A drawer** is the screen's height and 16 squares wide (`--ds-overlay-width`),
  leaving at least two squares of the page beside it, with one line on the side
  facing the page. `end` is the right of a left-to-right page. It has no handle.
- Each keeps its square of padding inside the safe area of a phone's notch and
  home indicator (`env(safe-area-inset-*)`); give the page
  `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- Each slides in from its edge and back out to it, in transform alone, while
  the backdrop fades (`--ds-overlay-enter`, `--ds-overlay-exit`,
  `--ds-overlay-easing`). With reduced motion it fades where it stands.

**Swiping it away.** On a touch screen a finger that drags a sheet down, or a
drawer towards its edge, moves it one to one after ten pixels, and the backdrop
fades as it goes. Dragged the other way it gives a little and pulls back. On
release DS1 projects where the throw would come to rest and dismisses when that
is past half its size and the finger is not moving back; otherwise it settles
home. Content scrolled down scrolls back up before the sheet moves, a strip
that scrolls sideways keeps its touches, and so do a slider, a range input and
anything marked `data-ds-overlay-no-swipe`. Dismissing sends `ds-close-request`
with the reason `swipe`: prevent it (unsaved changes, say) and the sheet
settles home. A mouse or trackpad closes it with Escape or the close button.
While the finger is still within those ten pixels a move towards the edge is
held from the page, so Safari does not scroll the page behind a modeless sheet
instead of moving the sheet.

A drawer beside a list is often modeless (`non-modal`), so a press on another
row swaps what it shows.

## The screen

`type="screen"` covers the whole screen on the page's paper
(`--ds-overlay-paper`), with a square of padding (none with `flush`). It
arrives by fading in and settling half a square. `ds-header` and
`ds-view drawer` fold their navigation into one on a narrow screen, through the
shared overlay behavior. Focus stays inside, Escape closes it, and the page keeps its scroll position.

## Popovers

A popover stands at a point: set `element.anchor = { x, y }` in viewport
coordinates before opening. DS1 bounds it to the visible viewport with half a
square of clearance and updates after content, window and mobile keyboard
resizing. `element.place()` is available after a synchronous content change.
Products need no resize listeners or clamping code. Keep the accessible label on
the native dialog. A menu that opens from a button is a
[Select](/3-unit/select/), and one that opens where the pointer is, a
[Context](/3-unit/context/): use a popover for a panel that is neither.

## Constraints

See the [Overlay reference](/4-page/overlay-reference/) for React, the frame, modeless overlays, responsive details, small choices on mobile and mobile sheet conventions.

<doc-constraint-list component="ds-overlay"></doc-constraint-list>
