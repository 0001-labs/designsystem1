---
title: App and chat frames
description: Your product inside Claude, ChatGPT, Codex, Figma, Mail and social apps, drawn from the words you give them.
---

Show a product where people meet it: in the app it is built in, in a chat, in an inbox or in a feed. Each example below is a working frame. Copy its code and change the words. Your product stays real: pass it as a live element or an iframe, and see [App content](/extensions/viskit/#app-content).

## App frames

<doc-platform-examples mode="apps"></doc-platform-examples>

Show what is being built in the app it is built in: Claude’s Code tab with the product in its preview pane, Codex beside its preview, or Figma with the product as the selected frame on the canvas. The product is the window’s content as in any other window, a live iframe or the product’s kit; the app around it is drawn.

```html
<ds-window kind="claude" label="Room shop" address="https://shop.example"
  prompt="Give the shop a calmer header." reply="Done. The preview shows it."
  model="Opus 5.5" items="Booking form, Dark mode" username="Studio">
  <iframe title="Room shop preview" src="/examples/layouts/shop/"></iframe>
</ds-window>
```

Choose `kind="claude|codex|figma"` and `appearance="light|dark"`. The scene owns every word:

| Attribute | Claude | Codex | Figma |
| --- | --- | --- | --- |
| `label` | The session, current in the sidebar and named above the thread | The thread | The file, in its tab and the layers panel |
| `project` | The project named over the sessions (Sessions when empty) | Not shown | Not shown |
| `page-title` | The preview tab's title (the address's host when empty) | Not shown | Not shown |
| `address` | The preview pane’s address | The preview’s address | Not shown |
| `prompt`, `reply` | The person’s message and the reply beneath it | The same | Not shown |
| `model` | Named under the composer; a last word Low, Medium, High or Max is shown as its effort | A chip in the composer | Not shown |
| `items` | Other sessions, comma-separated | Other threads | Layers in the frame |
| `username` | The account at the sidebar’s foot; `Name · Plan` shows the plan muted | Not shown | The avatar’s initial |

Figma’s frame badge and its width and height fields show the stage’s size as drawn. Narrow windows drop the side panels first, so the product keeps the room: Claude and Codex lose the sidebar under 900px and the thread under 520px; Figma loses the properties panel under 1000px and the layers under 600px. The panels load on demand, after the layout, so nothing moves and other kinds never carry them. The glyphs are drawn for these frames and carry no app logos. They are presentation templates, not exact copies of each release.

## Apps in a chat

<doc-platform-examples mode="chat"></doc-platform-examples>

Use `claude-chat`, `chatgpt`, `codex-chat` or `chatgpt-web` to show a conversation with your app. Supply the result as a live element or iframe. It keeps its own height while the reply appears.

Claude, ChatGPT and Codex windows share their toolbar, sidebar and composer icons. Set `asset-base` on `ds-window` or `ds-app-chrome` to use a local copy of the matching artwork. Each app loads one SVG sheet. The built-in outlines stay visible while it loads or if it is unavailable.

```html
<ds-window kind="claude-chat" label="Room bookings" username="Studio · Team" model="Opus 5.5 High"
  prompt="Who is arriving this week?" tool="Room shop · Show bookings" app
  reply="Four rooms are booked from Thursday.">
  <iframe title="Bookings" src="/examples/layouts/shop/" style="height:240px"></iframe>
</ds-window>
```

Choose `appearance="light|dark"`. The scene owns every word, and plays a conversation by setting the attributes in turn:

| Attribute | Shows |
| --- | --- |
| `greeting` | The line beside the mark while nothing has been sent, over the tall composer |
| `draft` | Words in the composer, with a caret and the send button |
| `prompt` | The person's message, at the thread's end side |
| `tool` | The line naming the tool the assistant called; an element with `slot="tool-icon"` stands before it |
| `app` | The window's content drawn in the thread, opening once |
| `reply` | The assistant's words under it |
| `busy` | The assistant at work: its mark pulses and the composer offers Stop |
| `label` | The chat, current in the sidebar and named above the thread |
| `items` | Other chats, comma-separated |
| `username` | The account at the sidebar's foot; `Name · Plan` shows the plan muted |
| `model` | Named under the composer; a last word Low, Medium, High or Max is shown as its effort |
| `project` | The project chip under the composer |

Use the same script in each frame. Pass elapsed milliseconds from your animation clock. The returned progress goes from zero to one while your app opens. Rewind by passing an earlier time. For reduced motion use `scene.durationMs`.

```js
import { chatScene } from '@0001-labs/design-system-1/extensions/viskit/chat'

const scene = chatScene(document.querySelector('ds-window'), {
  prompt: 'Who is arriving this week?',
  tool: 'Room shop · Show bookings',
  reply: 'Four rooms are booked from Thursday.'
})
scene.setTime(0)
```

### ChatGPT on a phone

<doc-social-example mode="chat"></doc-social-example>

Put any ChatGPT or Codex window inside `ds-device-bezel`. The iPhone frame always draws the mobile app, with its top bar, reply actions and composer. Every unnamed iframe inside takes the phone layout. The same attributes and `chatScene` work here. Add `edge-to-edge` so the chat runs under the status bar.

```html
<ds-device-bezel edge-to-edge time="9:41" asset-base="/licensed-device-art/">
  <ds-window kind="chatgpt" label="Room bookings" prompt="Who is arriving this week?"
    tool="Room shop" app reply="Four rooms are booked from Thursday.">
    <iframe title="Bookings" src="/sample-app/" style="height:360px"></iframe>
  </ds-window>
</ds-device-bezel>
```

## Instagram Reels

<doc-instagram-example></doc-instagram-example>

Use `ds-app-chrome kind="instagram"` around a video, image or live animation. The Reels header, action rail, account, caption, progress line and floating navigation are drawn around it. It has no account connection and publishes nothing.

```html
<ds-device-bezel edge-to-edge appearance="dark" network="wifi" asset-base="/licensed-device-art/">
  <ds-app-chrome kind="instagram" username="studio" caption="A moment in motion." likes="20.7K" progress="0.6">
    <video src="/film.mp4" muted playsinline></video>
  </ds-app-chrome>
</ds-device-bezel>
```

Set `username`, `avatar`, `caption`, `verified`, `likes`, `comments`, `reposts` and `shares` from the scene. Counts default empty; `progress` is a fraction from 0 to 1. Slot content fills the viewport. The device’s `edge-to-edge` mode runs the slotted page up under its status bar and omits the separate home strip; the status bar’s ink follows `appearance`, black for `light` over a light page and white for `dark` over a dark one or a photograph. Set `interactive` on AppChrome to emit `chrome-action` requests; no social actions happen automatically.

## Apple Mail

<doc-social-example mode="mail"></doc-social-example>

Place the email body inside `ds-app-chrome`. The message scrolls between the top controls and the toolbar. Press the sender to see the address. Set `lang="da"` for Danish labels.

```html
<ds-device-bezel edge-to-edge time="9:41" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/">
  <ds-app-chrome kind="apple-mail" username="Room shop" address="hello@rooms.example"
    recipient="Alex" posted="9:38" subject="See you on Saturday">
    <p>Pick up your key at the front desk.</p>
    <a slot="attachments" href="/arrival.pdf">Arrival guide</a>
  </ds-app-chrome>
</ds-device-bezel>
```

Set `avatar` to replace the initials with a photo. Match `appearance` on the phone and message. With `interactive`, the controls emit `chrome-action` with `detail.action` set to `back`, `previous`, `next`, `delete`, `move`, `reply` or `compose`. The host decides what each action does.

## LinkedIn, Instagram, Facebook and X

<doc-social-example></doc-social-example>

Use `ds-app-chrome kind="linkedin-message"`, `kind="instagram-message"` or `kind="facebook-message"` to see a message as the recipient's iPhone app shows it in LinkedIn, Instagram or Messenger, and `kind="x-post"` to see a post as X's iPhone app shows it. Instagram and Messenger draw a new thread: the recipient's profile at the top, then the message as a sent bubble under its time. Both draw the words you give them, so a draft can be read in place before it is sent: line breaks stay as written, LinkedIn, Instagram and Messenger show links in full and X shortens them, as each app does, and X marks mentions and hashtags. They are presentation only, with no account connection or sending.

```html
<ds-device-bezel edge-to-edge appearance="light" network="wifi" asset-base="/licensed-device-art/">
  <ds-app-chrome kind="linkedin-message" recipient="Mette Holm" byline="Founder at Hozo" username="Sam Berg" posted="10:42" caption="Hi Mette, …"></ds-app-chrome>
</ds-device-bezel>
```

| Input | LinkedIn message | Instagram and Messenger | X post |
| --- | --- | --- | --- |
| `caption` | The message | The message | The post |
| `username`, `avatar` | The sender | | The author |
| `recipient`, `byline` | Whom the thread is with, and their headline | Whom the thread is with, and the line under their name (`recipient-avatar` for their picture) | The reader in the reply bar |
| `handle`, `verified` | | | The author's handle, without @, and the verified mark |
| `posted` | The message's time | The time over the message | The time and date under the post |
| `comments`, `reposts`, `likes`, `views` | | | The counts beside the actions and under the post |

`posted` falls back to the device's `time`. A picture without `avatar` shows the name's first letter. Slot an image into an X post to show its media. Put the bezel in `edge-to-edge` mode: the presets leave room for the status bar (`--ds-app-chrome-inset-top`, 62px) and draw their own home indicator. `appearance` gives each app's own light and dark colours. Typefaces are the device's system face, glyphs are drawn for VisKit, and neither app's logo appears. Set `interactive` to emit `chrome-action` requests.

## Video in a phone frame

<doc-phone-video-example></doc-phone-video-example>

The video includes the whole frame, so nothing inside it can be pressed.
