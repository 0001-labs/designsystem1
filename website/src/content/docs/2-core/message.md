---
title: Message
description: A message in the flow of the page, in a tone, with actions and an optional dismiss.
---

A message stands where its words apply: the failure beside the form that failed, the warning above the list it is about. It is not positioned and takes no box or shadow. A square mark, one control high and filled in the tone's colour, carries the tone; the words sit on the paper beside it, each line one square, with the actions on the row below.

Message shows information on an app or page. Set `medium="inline"`, `medium="banner"`, `medium="toast"`, `medium="assistant"` or `medium="app"`. The medium describes how the message reaches a person: inline beside its words, as a banner across the top, as a toast, as an assistant message or as the app row. Tone describes what it means.

## Design examples

<doc-component-example example="message-proof"></doc-component-example>

## Try it

<doc-component-example example="message"></doc-component-example>

## Use it

```html
<ds-message tone="danger" heading="Couldn't save" text="Check your connection and try again." dismissible>
  <ds-button slot="actions" secondary>Try again</ds-button>
</ds-message>
```

Say what happened and what to do about it, in plain words. A message needs a title, a text or both: a one-line message is a `text` alone.

| Tone | Mark | Words | Role |
| --- | --- | --- | --- |
| `neutral` (the default) | The grey fill, with `info` | The text colour | `status` |
| `success` | Apple green, with `check` | The text colour | `status` |
| `warning` | Orange, with `warning` | The text colour | `status` |
| `danger` | The danger colour, with `warning` | The danger colour (`--ds-danger-color`) | `alert` |

The element is a live region: it gives itself `role="status"`, or `role="alert"` for danger, so a screen reader reads it when it appears. A `role` the page writes on the element is kept. `icon` names another icon from the [library](/2-core/icon/) for the mark, such as `lock` for something that cannot be changed.

## Dismissing

`dismissible` adds a close button at the end of the first line, labelled with `close-label` (the shared word "Close" by default). Pressing it fires `ds-message-dismiss`, which bubbles and is cancelable: unless a listener cancels it, the message hides itself. Cancel it to keep the message, or to remove it from the page's own state. `dismiss()` asks in the same way. When focus was in the message, it moves to the next control after it, so it never drops to the page.

```js
message.addEventListener("ds-message-dismiss", event => {
  event.preventDefault();
  store.dismiss(id);
});
```

## Across the top

`banner` makes the message a strip one square high across the top of its positioning context: put it in a positioned container, or at the page root. It is filled in the tone's colour, with the mark, the title and the text on one line, the actions at the end of the line and the close button last. It uses absolute positioning and reserves no room in the flow; leave a square for it where words stand under it.

<doc-component-example example="banner"></doc-component-example>

<doc-component-example example="banner-dismiss" compact></doc-component-example>

```html
<ds-message medium="banner" tone="success" text="Your changes are saved" literal>
  <a slot="actions" class="ds-link" href="/icons/">Browse icons</a>
</ds-message>
```

An action is a real link or button in the `actions` slot.

## Assistant

An assistant message stays in the page. Supply its identity through `heading` or the icon slot, its response as content, and its next steps through `actions`. The app owns conversation state and requests.

<doc-component-example example="message-assistant"></doc-component-example>

## Toast

Toast messages can be persistent or timed. Persistent messages stay until dismissed (`duration: Infinity`, the default); timed messages close automatically after their duration in milliseconds, such as `duration: 4000`. Both have a close button by default. The same choice applies to success and error messages after a promise finishes. The toast form uses the existing Sonner-based queue, gestures and announcements. Put one host in the app; `message()` sends messages to it.

```html
<ds-message medium="toast" position="bottom-right" close-button></ds-message>
```

```ts
import { message } from "@0001-labs/design-system-1";
message("Review required", { duration: Infinity });
message.success("Changes saved", { duration: 4000 });
message.error("Could not save");
message.promise(save(), { loading: "Saving", success: "Saved", error: "Could not save" });
message.dismiss();
```

<doc-component-example example="toast"></doc-component-example>

`message()` takes descriptions, actions, IDs, a duration and promise updates. A page without the element calls the same function as `toast()` from `1-root/feedback`, which draws the same toasts.

| Attribute | Default | What it does (as in Sonner) |
| --- | --- | --- |
| `position` | `bottom-right` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` or `bottom-right`. |
| `expand` | Off | Keeps the toasts spread out instead of stacked. |
| `visible-toasts` | `3` | How many toasts show at once. |
| `duration` | `Infinity` | Use `Infinity` to stay until dismissed, or milliseconds (for example `4000`) to close automatically. |
| `close-button` | On | Adds a close button to every toast. |
| `rich-colors` | Off | Fills success, info, warning and error toasts with their colour. |
| `contained` | Off | Not in Sonner: draws the toasts inside the nearest positioned parent, such as a panel's status area, instead of the window. |
| `label` | `Messages` | The region's accessible name; pass the product's own words. |
| `close-label` | `Close` | The close button's accessible name. |

## Native classes

The native CSS classes are `ds-notice` and `ds-notice__*`.

## Reporting a failure

A failed operation is different from a warning, invalid input or an expected refusal.
Colour alone never reports a failure. Give an error toast an explicit diagnostic:

```ts
message.error("Could not save your changes", {
  failure: { code: "document.save", message: "Document save failed" },
});
```

Inline, banner and assistant messages take the same `failure` object as a property
(`.failure`). It reports once when the diagnostic changes;
ordinary redraws do not report it again. For a custom error surface, call
`reportFailure({ code: "document.load", message: "Document load failed" })`
from `1-root/feedback`.

The browser emits `ds-failure` with `{ code, message }` for the application's
reporter to receive. No network destination is built into the component. Use stable,
authored codes and summaries; never pass filenames, document titles, input values,
emails or raw server responses. The visible message, description and slots are
never copied into the diagnostic. Validation and warning messages omit `failure`.

See the [Message reference](/2-core/message-reference/) for leading to the app, API, measures, React, A toast's options, behaviour and where it departs from Sonner.

<doc-constraint-list component="ds-message"></doc-constraint-list>
