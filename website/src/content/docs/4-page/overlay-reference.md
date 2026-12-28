---
title: Overlay reference
description: Details and options for Overlay, to look up after reading the guide.
---

Read the [Overlay](/4-page/overlay/) guide first.

## React

React uses the element directly, with the dialog in the light DOM. Register `ds-overlay` in the browser before mounting it. A product keeps the overlay open by preventing `ds-close-request`, whose `detail.reason` tells Escape from a close button while DS1 remains responsible for the keyboard. A sheet and a drawer stay on the page while they slide out, then leave.

```tsx
import "@0001-labs/design-system-1/ds1/4-page/ds-overlay";

<ds-overlay type="sheet" open={open} onds-close-request={() => setOpen(false)}>
  <dialog aria-labelledby="example-title">
    <h2 id="example-title" data-ds-overlay="title">Example</h2>
    <p>Content and actions belong to the app.</p>
    <button type="button" data-ds-overlay-dismiss>Close</button>
  </dialog>
</ds-overlay>
```

## The frame

A modal is 20 squares wide, with a square of padding, square corners and no
shadow. Set `--ds-overlay-width` for a different whole-square width. Colours,
type and scale follow the shared `--ds-*` tokens. The title stands on its
square's lower sixteen, as every row's words do; the header keeps its last
square for the close button only when there is one.

`flush` removes the padding and gap when the content already provides its own.
Set `--ds-overlay-height` for a tall, bounded frame. Content layouts belong to
the application; the frame supplies its paper, type, border, backdrop and
behaviour. `rotated` turns a document frame 90 degrees and swaps its viewport
bounds. Applications decide when to offer rotation.

Menus inside a modal must stay inside its native dialog or use the browser's own
top layer; body-level layers are outside the modal's interactive area. Aa mounts
its floating toolbar, menus, find controls and link field inside the closest
native dialog. Sync Aa before placing an older editor copy in an overlay.

## Modeless overlays

Set `non-modal` on `ds-overlay` to use native `show()` without a top layer or
inert background. Use `data-ds-overlay-inline` on its native dialog for a panel
in the document flow. `close-on-outside`, `block-outside` and `hold-scroll` configure the
same behaviour. If the product removes its launcher while open, set the
`returnFocus` property to `() => launcherRef.current` to resolve the replacement
after the closed state renders. DS1 still decides whether focus should return; a
modeless overlay does not steal it from an outside control. Set the mode before
opening. The shared stylesheet also installs into a containing shadow root, so
Lit products use the same frame without copying its CSS.

Modeless overlays can opt into `close-on-outside` and `block-outside`: the
outside click closes the overlay and does not activate the control behind it. A
gesture started inside stays inside. Escape closes only the top one. Set
`hold-scroll` to hold the page without fixing or moving its body. Nested modal
and modeless overlays release only their own scroll hold.

`await element.show()` waits for native opening and the first render of its
controls. `element.close()` closes and releases its hold immediately; camera
and media cleanup still belongs to the product's close handler.

Use `element.show({ immediate: true })` only when a rendered control must take
focus inside the opening gesture, such as a phone's search keyboard. The native
frame opens synchronously; focus that control before awaiting the returned
promise. Nested shared menus and inputs render synchronously too. When a new
input is added to an already open overlay, `input.renderNow()` exposes its
native field before gesture-time focus. Escape always closes the top sheet, including while typing or when focus is on the page. A nested editor, `closeOnEscape={false}` or a prevented close request cannot block a sheet’s Escape dismissal. Its existing close event still runs, so drafts and cleanup remain the caller’s responsibility. Other overlay types retain their configured Escape behavior. Keyboard scrolling inside the overlay remains available while the page behind is held.

Configure a floating overlay with `--ds-overlay-inset`, `--ds-overlay-margin`,
`--ds-overlay-width`, `--ds-overlay-max-width`, `--ds-overlay-max-height` and
`--ds-overlay-layer`. Transparent media frames may set `--ds-overlay-paper` and
`--ds-overlay-border`. Use `--ds-overlay-overflow: hidden` when a bounded layout
provides its own scrolling regions.

### Responsive details

Use `type="detail"` for details that belong beside the work on desktop and rise
from the bottom on a phone. It follows viewport changes while open, keeps the
same dialog and focused field, and uses the visible viewport above the keyboard.
The sheet keeps the shared safe-area padding, scrolling and swipe dismissal.
For non-modal apps set `nonModal = true`, `holdScroll = false` and
`blockOutside = false`: the page remains interactive and scrollable at both sizes.
Keep anchored menus as `popover`, explicit side navigation as `drawer` and
full-screen documents as `screen`; those do not opt into responsive details.

Link’s people/access panels are the first consumer of this pattern. Other
consumers retain their chosen types until their own scoped migration.

### Small choices on mobile

Select menus and calendar pickers stay anchored to their field on mobile: centred
horizontally and exactly **4 CSS pixels** below the trigger (the gap does not scale).
Their rows and widths retain the design grid. At a screen edge they shift inward;
when below cannot fit and above has more room, they open 4px above instead.
Otherwise the available height is bounded and the choices scroll inside it.
Placement follows scroll, resize and the visible keyboard viewport, inside safe areas.
For a compact calendar in an Overlay popover, pass its field as `trigger` alongside
its desktop `anchor` point. Desktop placement and point/context/submenus keep their
existing rules. Clear on a calendar picker dismisses it and restores its field’s
focus; applications embedding a standalone month close their own context after
the clear has saved successfully (a failed save stays open with its error).

### Mobile sheet conventions

At phone widths (up to 768px), sheet close controls marked
`data-ds-overlay="close"` are visually hidden. They retain their accessible
button and name for assistive technology. Keep swipe, Escape and the configured
backdrop/outside dismissal available; do not disable every way to leave a sheet.
A modeless sheet has no backdrop, so the page above it stands for one: with
`closeOnBackdrop` (the default) a press there closes it with the reason
`outside`, and the press still reaches the page. A finger closes an overlay
that closes outside as it lifts, since Safari sends no click for a tap on
something that is not itself clickable; a mouse closes it on its click.
Desktop close controls retain their existing appearance.

For tabs, mark the native dialog `data-ds-overlay-tabbed`, keep the tabs in
`data-ds-overlay="header"`, and wrap the changing content in
`data-ds-overlay="body"`. On mobile the sheet occupies a stable bounded height;
tab contents scroll inside it, even when one panel is short. Its height follows
the visual viewport, keyboard, rotation and safe areas. Desktop sizing is unchanged.
A people/access sheet may start with its tabs and use `aria-label` for its
nonvisual dialog name, without a separate visible title. This pattern does not
change the labels, permissions or actions of those tabs.
