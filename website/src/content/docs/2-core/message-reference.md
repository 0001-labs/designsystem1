---
title: Message reference
description: Details and options for Message, to look up after reading the guide.
---

Read the [Message](/2-core/message/) guide first.

## Leading to the app

`medium="app"` is the row at the top of a site that leads to its iPhone app: the app's picture, its name (`heading`) with one line about it (`text`) in the muted ink under it, Open and the close. It stands in the flow above the site's own header, on the paper, with a hairline at its foot.

<doc-component-example example="message-app"></doc-component-example>

```html
<ds-message medium="app" heading="Field notes" text="Notes for the day, kept on your phone" literal
  src="/app-icon.png" app-id="1234567890" open="https://example.com/notes"></ds-message>
```

It decides for itself where it shows, before it draws, so it never pops in after the page:

| Where | What shows |
| --- | --- |
| Safari on an iPhone or iPad, with `app-id` | Nothing of its own: it writes Apple's `<meta name="apple-itunes-app" content="app-id=…, app-argument=…">` and Safari draws its Smart App Banner. |
| Chrome, Firefox, Edge and iOS's other browsers | The row. |
| A computer, Android, a page opened from the home screen, an app's own web view | Nothing. |
| Anywhere, once closed | Nothing again in this browser (remembered under `remember`, one name per app by default). |

Safari reads the meta tag as the page loads, so a page that knows its app writes the tag in its own head; the element writes one only where the page did not. Without `app-id` (an app not yet in the App Store, with only `app-url`), Safari draws the row as the other browsers do.

Open is a link to the app's store address (`app-url`, or the App Store's own from `app-id`), which offers Open when the app is installed. With `open`, the link first tries that address (a universal link or the app's own scheme, the page the person is on) and goes to the store when the page is still in view a moment later. `preview` draws the row on any device, for documentation.

| Attribute | What it does |
| --- | --- |
| `heading` | The app's name. |
| `text` | One line about it. |
| `src` | The app's picture; the `icon` slot takes an element instead. |
| `app-id` | The App Store id: Apple's banner and the store address. |
| `app-url` | The store address, when it is not the App Store's own. |
| `open` | The address that opens the app at this page. |
| `remember` | The name the close is remembered by. |
| `preview` | Draw it on any device. |

It is three squares high: half a square above and below two squares of content. The picture fills two squares with a picture's corners and a hairline; the name and the line take a square each on the sixteen, fading over their last square where they are cut, never with an ellipsis; Open (the primary button, one control high) and the close each stand on the sixteen of the square in the middle of the two, the close in a one-square cell at the end; one square at each side. Every measure follows the scale. It is a region named by the app's name.
## API

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `neutral`, `success`, `warning`, `danger` | `neutral` | The mark's colour and icon, and the role. |
| `heading` | string | Empty | A title on the first line, in the medium face. |
| `text` | string | Empty | The text. The default slot takes its place. |
| `literal` | boolean | `false` | Show `heading` and `text` as written, never looked up. |
| `icon` | string | The tone's | Another icon for the mark. |
| `dismissible` | boolean | `false` | Show the close button. |
| `banner` | boolean | `false` | A strip across the top of its positioning context. |
| `medium` | `inline`, `banner`, `toast`, `assistant`, `app` | `inline` | How the message reaches a person; `app` is the row leading to the site's app (see above). |

| Slot | What it holds |
| --- | --- |
| Default | The text, when it needs more than words. |
| `heading` | The title. |
| `icon` | An icon of the page's own inside the mark. |
| `actions` | Buttons or links, on the row under the words. |

## Measures

The mark is one control high (16px) in a one-square cell, so the words start one square in; the close button takes a one-square cell at the end of the first line. Each line of the title and the text is one square, and the actions share one row with half a square between them. The message fills the width it is given. Tones set `--ds-message-mark`, `--ds-message-mark-ink` and `--ds-message-ink`.

## React

React uses the element directly. The words and actions are light DOM and the role is in the markup, so the server's HTML is already a live region. `dismissible` shows the close button and leaves removing the message to the product. Register `ds-message` in the browser before hydration.

```tsx
import "@0001-labs/design-system-1/ds1/2-core/ds-message";

<ds-message tone="warning" heading="Edited somewhere else" dismissible
  onds-message-dismiss={() => setShown(false)}>
  Your changes are safe on this device.
  <ds-button slot="actions" secondary onClick={keepMine}>Keep mine</ds-button>
  <ds-button slot="actions" secondary onClick={loadTheirs}>Load theirs</ds-button>
</ds-message>
```

The app banner takes the same attributes: `<ds-message medium="app" heading="Field notes" text="Notes for the day, kept on your phone" src="/app-icon.png" app-id="1234567890" open={deepLink} />`.

## A toast's options

`id`, `description`, `duration` (`Infinity` keeps it), `icon` (a Design system 1
icon name), `action` and `cancel` (`{ label, onClick }`; the toast closes after
the click unless `onClick` calls `preventDefault()`; with `href`, not in Sonner,
the button is a link and closes the toast as it is followed), `dismissible`,
`closeButton`, `important` (announced assertively; an error is unless it says
`false`), `onDismiss` and
`onAutoClose`. `message.promise()` also takes `loading`, `success`, `error` (text,
or a function of the result) and `finally`.

### Behaviour

As in Sonner: the newest toast is in front, the next two peek out behind it,
and hovering or focusing the stack spreads them out and pauses their time, as
does holding a toast or hiding the tab. A swipe towards the edge dismisses a
toast; Alt+T moves focus to the toasts and Escape lets go. Loading toasts stay
until they are updated or dismissed.

### Where it departs from Sonner

A toast is drawn as Design system 1's label, not as Sonner's card: an ink chip
one control high for each line of words, in the tooltip's colours (black with
white words, turning over in dark mode), padded 4px, with no line and no
shadow. It is as wide as its words, up to sixteen squares. Actions and Cancel
are words of the same size, underlined. The pile advances one square per
toast, a control and the rest of the square, and stands one square clear of
the edge and the phone's safe area. Only `transform` and `opacity` animate; a
toast stacked behind takes the front one's height at once. Swiping works
towards the vertical edge only. Moving the element to another parent keeps its
toasts and the time each had left. An error is announced assertively unless it
says `important: false`.

Set `--ds-toast-width`, `--ds-toast-background` and `--ds-toast-color` on
`ds-message` with shared tokens to fit a surface.
