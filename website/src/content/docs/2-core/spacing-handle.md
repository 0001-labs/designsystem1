---
title: Spacing handle
description: A line to drag, or move with the arrow keys, that changes a spacing value in an editor.
---

Changes one value by dragging or with the keyboard. It is a `role="slider"` for editors: the application owns the document, the preview, saving and undo.

<doc-component-example example="spacing-handle"></doc-component-example>

```js
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-spacing-handle';

handle.options = {
  value: 20, min: 0, max: 100, step: 10,
  onPreview: value => preview(value),
  onCommit: value => save(value),
};
```

`options` is a property and is read again at every event. Update its `value` after a commit: the handle never changes the value it was given. Set the `label` attribute to what it changes, such as “Gap above the title”.

## Dragging

A press starts a drag after `threshold` pixels. Each move calls `onPreview`, and release calls `onCommit` once with the value rounded to `step`. Escape, a lost pointer or a window that loses focus cancels: `onPreview` gets the starting value back and nothing is saved. A press released without moving calls `onTap`.

## Keyboard

| Key | What it does |
| --- | --- |
| Arrow Right or Up, Arrow Left or Down | One `step` up or down |
| Shift with an arrow | One `shiftStep` |
| Home, End | To `min` or `max` |
| Escape | Cancels the keys pressed so far |

Keys add up in the preview and commit once, on key up or when the handle loses focus.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `value`, `onCommit(value)` | Required | The current value, and the final change. |
| `min`, `max` | 0, none | The range. |
| `step`, `shiftStep` | 1, ten steps | What a commit rounds to, and the change with Shift. |
| `axis` | `horizontal` | `horizontal` or `vertical`. |
| `gain` | 1 | Value per pixel. Use 2 for a handle in the middle of a gap that grows on both sides. |
| `threshold` | 3 | Pixels of travel before a drag starts. |
| `snapPreview` | false | Rounds the preview to `step` too. |
| `immediateKeyboard` | false | Commits on each key. |
| `keyboard` | true | `false` leaves the keys to a native input. |
| `disabled` | false | Ignores the pointer and the keys. |
| `onPreview`, `onStart`, `onEnd`, `onPointerStart`, `onTap` | None | Follow the drag as it happens. |

`--ds-handle-ink`, `--ds-handle-label-ink` and `--ds-handle-label-paper` colour the line and its tag. `bindSpacingHandle(target, () => options)` gives an element of your own the same behaviour and returns a function that removes it.
