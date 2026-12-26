---
title: VisKit
description: Real app content, presented in windows and device frames.
---

VisKit supplies desktop windows, device bezels and platform controls. Show the actual app in every demo, guide and film. Its production code owns every screen, label, control and interaction. You can change the records. Never invent UI to complete a story. If the app cannot show a step, omit it.

| Layer | Contains |
| --- | --- |
| [Windows](#windows) | macOS app windows, Safari, Google Chrome and Microsoft Edge |
| [Apple Mail](#apple-mail) | An open email on iPhone, with the sender, recipients, subject and message controls |
| [LinkedIn, Instagram, Facebook and X](#linkedin-instagram-facebook-and-x) | Messages in LinkedIn, Instagram and Facebook Messenger, and an X post, drawn from the words you give them |
| [App frames](#app-frames) | The product being built in Claude, Codex or Figma |
| [Device Bezels](#device-bezels) | Measured iPhone and iPad artwork with a live app viewport |
| [AppChrome](#app-chrome) | Window controls, browser toolbars, status bars and device time |
| [App content](#app-content) | The product’s real, revision-pinned app on sample data |

[Open the owner preview](/extensions/viskit/gallery/) to compare the window styles and 20 device variants. The licensed artwork is shown only to the owner.

VisKit is an open-source, opt-in extension. Import `@0001-labs/design-system-1/extensions/viskit/window`, `device-bezel` or `app-chrome`. The core bundle does not load VisKit. The device artwork is supplied separately and is excluded from the public package.

The default device clock is **00:01**. Browser addresses are empty until supplied. Controls are presentation-only by default. Opting into interaction emits requests for the scene to handle; it does not close or navigate the host page.

## Windows

<doc-platform-examples mode="windows"></doc-platform-examples>

`ds-window` defaults to 4:3 on desktop and 4:5 on phones. Keep the first action in view below the toolbar. Longer pages scroll inside the window. Use a [Device Bezel](#device-bezels) for a phone screen.

### On a phone

1. **Show the phone layout.** The app takes the window’s own width. A window given `viewport-width` stops shrinking on a phone once its app would be drawn under 60%, and lets the app lay itself out instead.
2. **Keep the whole frame on the page.** It is as wide as the words beside it. In a carousel every card fits the screen.
3. **Show one frame at a time.** Where a computer shows a window with a phone over it, show the phone alone.
4. **Keep the frame still.** Only the app inside it moves, and it keeps its size while a scene plays.
5. **Let people stop it.** Play a scene only while it is in view, with a pause button. With reduced motion it rests on its finished state.

<doc-constraint-list component="ds-window"></doc-constraint-list>

`playScene` keeps the fifth rule for any scene. It starts when a third of the stage is in view, stops when the stage or the tab is hidden, and sets the button’s name and icon. The button is a `ds-button` holding a `ds-icon`.

```ts
import { chatScene } from '@0001-labs/design-system-1/extensions/viskit/chat'
import { playScene } from '@0001-labs/design-system-1/extensions/viskit/player'

const scene = chatScene(frame, turn)
const player = playScene(stage, { control: button, draw: scene.setTime })
player.load(scene.durationMs)
```

Call `rest()` when a person starts using the demo, and pass `finished` to load the next scene.

`ds-window` wraps app content in a macOS application window or a Safari, Google Chrome or Microsoft Edge browser window.

```html
<ds-window kind="safari" label="Orders" address="shop.example">
  <iframe title="Orders preview" src="/sample-app/"></iframe>
</ds-window>
```

Choose `kind="macos|safari|chrome|edge"` and `appearance="light|dark"`. Use a real app kit in the viewport; keep the window upright and scale it as a whole. Browser controls use shared DS1 icons within platform-specific geometry. These are configurable presentation templates, not version-certified replicas of each browser release.

The `viewport` CSS part owns the app area. A slotted iframe fills it. Add `interactive` to emit `chrome-action` requests such as `back`, `reload` and `close`; the scene decides what those requests do.

### Compact Mac

A title bar one square high (20px, multiplied by DS1’s `--ds-sf`), its hairline the grid's line under it, with three muted window controls and a centred title or address. Use `kind="macos-compact"` and set `href` to make the title a normal link that opens in a new tab. Without `href`, the title is plain text. Set `--ds-window-chrome-background` and `--ds-window-chrome-color` to match the content.

<doc-compact-window-example></doc-compact-window-example>

```html
<ds-window kind="macos-compact" label="Room shop" href="/examples/layouts/shop/">
  <iframe title="Shop design" src="/examples/layouts/shop/"></iframe>
</ds-window>
```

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

Figma’s frame badge and its width and height fields show the stage’s size as drawn. Narrow windows drop the side panels first, so the product keeps the room: Claude and Codex lose the sidebar under 900px and the thread under 520px; Figma loses the properties panel under 1000px and the layers under 600px. The panels load on demand, after the layout, so nothing moves and other kinds never carry them. The glyphs are drawn for these frames and carry no app logos. Claude follows the supplied 13 November 2026 screenshot of its Code tab; Codex and Figma follow each app’s layout without a measured reference. All three are presentation templates, not version-certified replicas.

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

The examples use a 267px sidebar for the desktop ChatGPT window and a 252px sidebar for Claude. ChatGPT web uses a 768px composer. The frames use system fonts. Sidebar items and app results belong to the scene. The sidebar collapses below 900px.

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

### Fit a chat into a space

To fit a window into a smaller space, give its parent a width and height and set `viewport-width` and `viewport-height` in CSS pixels. A browser window adds its toolbar above that viewport. A chat uses those dimensions for the whole conversation.

## Device bezels

The catalogue includes 20 colour variants: iPhone 17 Pro Max, iPhone 17 Pro, iPhone 17, iPhone Air, iPad Pro 13, iPad Pro 11 and iPad mini. Measurements and artwork provenance follow the [supplied Figma community file](https://www.figma.com/design/8azymSnKt4pnYTZqdzQ7tF/?node-id=507-24672).

<doc-device-bezel-example></doc-device-bezel-example>

[Compare every variant in the owner preview](/extensions/viskit/gallery/).

```html
<ds-device-bezel
  device="iphone-17-pro-max-deep-blue"
  asset-base="/licensed-device-art/"
  time="00:01"
  browser="safari"
  address="shop.example">
  <iframe title="App preview" src="/sample-app/"></iframe>
</ds-device-bezel>
```

`BEZELS` exports each artwork size, screen rectangle and source node. `screenGeometry` scales the viewport uniformly without changing its logical app dimensions. `asset-base` names the folder containing the artwork filenames in the catalogue. `chrome-assets` optionally supplies the separately licensed status icons. `appearance` changes the screen surroundings; `browser="safari"` adds the mobile toolbar. Set the `status` JavaScript property to `false` when the app content already includes a status bar. A slotted iframe without a `name` is named `ds1-handheld` and inserted again, since a browser reads the name only on insertion, so a Design system 1 app inside takes the phone scale, as on a real phone.

The inline example is public and includes the iPhone 17 Pro Max Deep Blue artwork and status icons. The remaining artwork is available in the owner preview through its authenticated asset route. Original artwork is not included in npm. Obtain and use artwork under the source terms; importing it does not grant redistribution rights. Missing artwork is reported explicitly rather than replaced with a different device.

### Video in the original phone frame

<doc-phone-video-example></doc-phone-video-example>

### Ezo in the original phone frame

Complete an item in a sample Weekend list. The video uses Ezo’s actual components and includes the original phone and Safari bars.

<doc-phone-video-example product="Ezo" file="ezo-phone-video" download="VisKit-Ezo-phone-example.mp4"></doc-phone-video-example>

The downloadable video includes the complete frame. Playback cannot scroll or interact with the app. Its editable `.vis` source is created and rendered through the Visual CLI.

### Screen

`ds-screen` lays a display's surface over what it holds: a pixel grid one device pixel fine, a soft band rolling down every 8 seconds and still grain. It draws its own textures, pauses off screen and stands still when motion is reduced.

```html
<ds-screen style="border-radius:inherit">
  <img src="/app.webp" alt="The app on a sample day">
</ds-screen>
```

Set `--ds-screen-opacity` (default `.5`) for its strength and `--ds-screen-pixel` for the grid's pitch. The `glass` part owns the layers.

## Instagram Reels

<doc-instagram-example></doc-instagram-example>

Use `ds-app-chrome kind="instagram"` around a video, image or live animation. The Reels header, action rail, account, caption, progress line and floating navigation follow the supplied October 2026 iPhone screenshot. This is presentation chrome; it has no account connection or publishing behavior.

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

## App chrome

<doc-platform-examples mode="chrome"></doc-platform-examples>

`ds-app-chrome` draws the controls independently of the window or device artwork. Available kinds are `apple-mail`, `macos`, `macos-compact`, `safari`, `chrome`, `edge`, `ios`, `ipados`, `safari-ios`, `chrome-android`, `instagram`, and the [app frames](#app-frames) `claude`, `codex` and `figma`, which hold their content in their own stage.

```html
<ds-app-chrome kind="ios" time="00:01"></ds-app-chrome>
<ds-app-chrome kind="safari" label="Orders" address="shop.example"></ds-app-chrome>
```

Add `static` to a Device Bezel used as an illustration. Its content becomes inert: wheel, touch, keyboard focus and clicks cannot interact with the embedded app; the surrounding page still scrolls. Give the frame `role="img"` and an `aria-label` describing the illustration. Leave `static` off for live previews.

`network="wifi"`, `network="5G"`, `network="4G"` or `network="LTE"` chooses the connection indicator on AppChrome and Device Bezels. Single-SIM signal bars follow the Figma status component; `dual-sim` opts into the separately drawn dual-SIM variant. With `chrome-assets` (or AppChrome’s `asset-base`), Wi-Fi and battery use the original Figma vectors. Battery level remains adjustable with `battery="80"`. SF Pro is the typeface; SF Symbols is Apple’s symbol library.

The time defaults to **00:01** and remains editable. The address has no default. Both light and dark appearances are supported. iOS status geometry follows the source status component; device artwork supplies the camera island. `asset-base` can supply `status-wifi.svg` and `status-battery.svg` from appropriately licensed assets.

For interactive scenes, set `interactive` and listen for `chrome-action`. Its `detail.action` identifies the requested action. Buttons stay disabled in presentation mode; the component never navigates, closes a page or mutates app records itself.

Platform chrome intentionally uses native typography and dimensions. DS1’s surrounding documentation and editor controls retain DS1’s own sizing and typography. Browser toolbars have separate macOS layouts: Safari 27 compact (52px), Google Chrome 155 (86px) and Microsoft Edge 156 (80px), with browser-specific vector controls, native tab curves and light/dark surfaces. Chrome uses site controls; Edge uses site information and a favorites toolbar; Safari groups sidebar, history and sharing controls in compact capsules. These presets show a normal webpage without profile-specific extensions or optional assistant buttons.

Set `favicon` to the scene’s icon URL. The `backAvailable` and `forwardAvailable` properties control history availability (defaults: true and false). Edge hides unavailable Forward; the other browsers dim it. `ds-window` forwards these properties. Browser updates, custom themes and OS font rendering can change the appearance; these are versioned presentation presets, not a running browser.

## App content

Load the real application URL in an iframe, or mount the product’s published **kit** on sample records. Keep captions, playback, scene selection and downloads outside the frame. A screenshot cannot serve as an interactive demo.

Constraint C023 checks windows and device bezels. Mark a bare viewport with `data-ds-showcase` to check it too. It rejects hand-built screens, lookalike actions layered over an app, and unverified inline documents. A plain link can stand in while a real view loads. Check the source behind each URL and confirm that every action belongs to the app.

```ts
import { appFrame } from '@0001-labs/design-system-1/extensions/viskit';

const response = await fetch('/kit/latest.json');
if (!response.ok) throw new Error('The app is unavailable.');
const kit = await response.json();
const frame = appFrame({ title: 'Orders', kit, options: { path: '/orders' } });
document.querySelector('ds-window')!.replaceChildren(frame);
```

For a standalone production bundle, pass `entry: '/review/app.js'` in place of `kit` and `options`. The sandbox can run scripts and has no access to account storage. Use a live route when the demonstration needs the app’s server.

**Status: first version.** VisKit’s build and server scripts belong to the 0001 System, and its components ship in the npm package. Any product that builds with Vite (Vite+, plain Vite or Astro) and serves static files can publish one.

### What a kit is

The product's real app on made-up records: the app's own root component, every section, control and stylesheet as the app ships them, mounted on sample data. It comes as one classic script and one stylesheet.

- **No live data.** The kit answers the app's network itself from sample records. No keys, no sign-in, no requests leave the page. A kit is as public as the app's own bundle.
- **Published with every deploy** at `https://<site>/kit/`: `latest.json`, which names the current revision, and `<revision>/` with `kit.js`, `kit.css`, the files the stylesheet takes from `public/`, and `manifest.json`.
- **The revision is the content's hash.** The manifest lists every file with its sha256 and the commit it was built from. An unchanged kit keeps its revision across deploys.

VisKit has four files:

| File | Used by | What it does |
| --- | --- | --- |
| `build.mjs` | The product | Bundles the kit entry with the product's own Vite and writes `dist/kit/` |
| `serve.ts` | The product, when a Worker answers first | `filmKit(request, env.ASSETS)` answers `/kit/` for every origin |
| `player.js` | The film project | `window.VisKits`: finds a kit, loads it into the film's page and pins its revision |
| `pull.mjs` | The film project | Keeps a checked local copy of a kit |

### In the product

The example is a React app served by a Worker, its kit named `ledger`.

#### Export the app's root from its mount

The kit imports the real app, so nothing is cut out of the source at build time. Keep the root component in one file and the page mount in another:

```tsx
// src/start.tsx: the page mount
import { createRoot } from "react-dom/client";
import { App } from "../../visual-kit/main";

createRoot(document.getElementById("root")!).render(<App />);
```

`src/main.tsx` exports `App` and mounts nothing.

#### Write the kit entry

The entry imports the root, answers the app's network from sample records, and sets `window.VisKit`. `mount(element, options)` is all a film must have. Anything else the films drive, such as how many requests are still open, is the product's own.

```tsx
// src/film/kit.tsx
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { App } from "../../main";
import { sampleState } from "../../../shared/sample";

let records = null;
let root: Root | null = null;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

// The app's network, answered from the sample records. Nothing leaves the page.
window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, "https://kit.invalid");
  if (url.pathname === "/api/state") return json(records);
  if (url.pathname === "/api/session") return json({ kind: "owner", plan: "plus" });
  return new Response("Not in the film", { status: 404 });
}) as typeof fetch;

function mount(element: HTMLElement, options: { today: string }) {
  root?.unmount();
  records = sampleState(options.today);
  root = createRoot(element);
  flushSync(() => root!.render(<App />));
}

window.VisKit = { name: "ledger", mount };
```

Answer a save with the app's own validation and keep the result, so what the app does to its records in a film is the app's own code.

#### Build the kit at the end of every build

Add `film:kit` to `package.json` and run it last, after the app's own build, which empties `dist`:

```json
"build": "vp run check && vp build && vp run film:kit",
"film:kit": "node ../System/parts/film-kit/build.mjs --name ledger --entry src/film/kit.tsx"
```

| Option | Default | For |
| --- | --- | --- |
| `--name` | Required | The kit's name: lowercase letters, digits and hyphens |
| `--entry` | Required | The kit entry |
| `--out` | `dist/kit` | Where the host serves from. An Astro site on a Worker: `dist/client/kit` |
| `--public` | `public` | The folder the stylesheet's `/…` addresses come from |
| `--config` | none | A Vite config with the plugins the app needs, such as React's or Tailwind's |
| `--headers` | none | A static host's `_headers` file, for step 5 |

The build prints the kit's name, revision and file count, and says so when the checkout had uncommitted changes.

#### Serve `/kit/` to every origin

Films load the kit from another origin, so `/kit/` answers every one: `Access-Control-Allow-Origin: *`, a year's immutable caching for a revision, and no caching for `latest.json`.

In a Worker that runs first, call `filmKit()` before sign-in, so the kit never asks for a session:

```ts
import { filmKit } from "../../System/parts/film-kit/serve";

export default {
  async fetch(request: Request, env: Env) {
    const kit = await filmKit(request, env.ASSETS);
    if (kit) return kit;
    // …sign-in and the app's own routes
  },
};
```

On a static host (Cloudflare Pages, Workers static assets, Amplify), pass `--headers dist/_headers` to the build instead. It adds the same headers for the kit's folder.

#### Deploy, then check

```bash
curl -s https://<site>/kit/latest.json
```

```bash
curl -sI https://<site>/kit/<revision>/manifest.json
```

`latest.json` names the revision just built, and the manifest answers with `Access-Control-Allow-Origin: *`.

### In the film project

#### Register the host

Add one line to `scenes/kits/hosts.js`, the list of where each product publishes its kit:

```js
VisKits.register('ledger', 'https://<site>/kit/');
```

#### Load the kit

A scene loads `../film-kit/player.js` and `../kits/hosts.js`, resolves the kit, and writes its tags into the app's own page, an iframe's `srcdoc`. Anything that must run before the app, such as a film clock, goes before the kit's tags.

```js
const kit = await VisKits.resolve('ledger', story.kit);
frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"></head><body>
  <div id="root"></div>
  <script src="../../my-film/clock.js"></script>
  ${VisKits.tags(kit)}
</body></html>`;
frame.addEventListener('load', () => {
  frame.contentWindow.VisKit.mount(frame.contentDocument.getElementById('root'), { today: '2026-10-19' });
}, { once: true });
```

`resolve()` returns the kit's name, revision, commit, scripts, styles and files, and where it came from: `live`, `pinned` or `local`.

#### Typefaces

Captions drawn beside the app take the app's typefaces from the same kit. `VisKits.fontFaces()` returns the kit's `@font-face` rules for the named families, with their addresses made absolute, as CSS for the film's own page:

```js
style.textContent = await VisKits.fontFaces(kit, ['GT-America-Standard-Regular', 'Iosevka']);
```

#### Choose a version

The page's `?kit=` comes first, then the film's own choice, then `latest`. Several kits are separated by commas: `?kit=ledger@latest,notes@local`.

| Choice | Plays |
| --- | --- |
| `latest` | What the product has deployed now |
| `?kit=<name>@<revision>` | That revision, pinned |
| `local` | The pulled copy in `scenes/kits/<name>/` |

Each kit resolves once per page load, so a page never mixes two revisions. When the host cannot be reached, the local copy plays instead and the console says so.

#### Renders pin their revision

The renderer reads the revisions its first page took (`VisKits.settled()`, or `VisKits.pinQuery()` as a `kit=` query) and opens every other capture page on the same ones. The render's manifest records them under `kits`.

#### Keep a local copy

```bash
vp run kit:pull ledger
```

`kit:pull <name> [revision]` downloads a revision, checks every file against the manifest's sha256 and writes `scenes/kits/<name>/`. Earlier copies are removed. Pull before publishing a film that must not change.

### Limits

1. **A host keeps only its current revision.** Each deploy replaces the last kit. A film pinned to an older revision plays only from a pulled copy.
2. **Films find controls by their labels.** A film presses the app's controls by their accessible names (`[aria-label="Show the calendar"]`) and finds rows by their words. Renaming a label in the product breaks the film that uses it, from the next deploy on. Play the product's films after changing words they use, or pin them to a pulled revision.

### Existing kits

The former `VisualKit` / `VisualKits` and `FilmKit` / `FilmKits` globals remain compatible aliases. Existing `/kit/` URLs, revision hashes and recorded films keep their meaning. New entries set `VisKit`; new players use `VisKits`. The source folder remains `0001/system/parts/film-kit`, the components remain in `ds1/extensions/viskit/` and this page remains at `/visual-kit/`, so existing imports and links continue to resolve.
