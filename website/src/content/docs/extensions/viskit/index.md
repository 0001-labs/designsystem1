---
title: VisKit
description: Real app content, presented in windows and device frames.
---

VisKit draws windows, phones and browser bars around a real app. Use it in a demo, a guide or a film. The app inside is always the shipping one on sample records: never draw a screen, a control or a step it does not have.

| Need | Use |
| --- | --- |
| A Mac app or a browser | [Window](#windows) |
| An iPhone or an iPad | [Device bezel](#device-bezels) |
| Claude, ChatGPT, Codex, Figma, Mail or a social app | [App and chat frames](/extensions/viskit/scenes/) |
| Only the bars | [App chrome](#app-chrome) |

```ts
import '@0001-labs/design-system-1/extensions/viskit/window';
import '@0001-labs/design-system-1/extensions/viskit/device-bezel';
import '@0001-labs/design-system-1/extensions/viskit/app-chrome';
```

The core bundle does not load VisKit. Device artwork is licensed separately and is not in the npm package. The owner can compare every variant in the [device gallery](/extensions/viskit/gallery/).

## Windows

<doc-platform-examples mode="windows"></doc-platform-examples>

```html
<ds-window kind="safari" label="Orders" address="shop.example">
  <iframe title="Orders preview" src="/sample-app/"></iframe>
</ds-window>
```

Choose `kind="macos|macos-compact|safari|chrome|edge"` and `appearance="light|dark"`. A window is 4:3 on a computer and 4:5 on a phone, and longer pages scroll inside it. To fit it into a smaller space, give its parent a size and set `viewport-width` and `viewport-height` in CSS pixels.

### Compact Mac

`kind="macos-compact"` has a title bar one square high. `href` makes its title a link, and `--ds-window-chrome-background` and `--ds-window-chrome-color` match it to the content.

```html
<ds-window kind="macos-compact" label="Room shop" href="/examples/layouts/shop/">
  <iframe title="Shop design" src="/examples/layouts/shop/"></iframe>
</ds-window>
```

### On a phone

1. **Show the phone layout.** The app takes the window's own width.
2. **Keep the whole frame on the page.** In a carousel every card fits the screen.
3. **Show one frame at a time.** Leave out the window behind a phone.
4. **Keep the frame still.** Only the app inside it moves.
5. **Let people stop it.** Play a scene only while it is in view, with a pause button. With reduced motion it rests on its finished state.

`playScene` keeps the fifth rule:

```ts
import { chatScene } from '@0001-labs/design-system-1/extensions/viskit/chat';
import { playScene } from '@0001-labs/design-system-1/extensions/viskit/player';

const scene = chatScene(frame, turn);
const player = playScene(stage, { control: button, draw: scene.setTime });
player.load(scene.durationMs);
```

Call `rest()` when a person starts using the demo, and pass `finished` to load the next scene.

<doc-constraint-list component="ds-window"></doc-constraint-list>

## Device bezels

<doc-device-bezel-example></doc-device-bezel-example>

```html
<ds-device-bezel device="iphone-17-pro-max-deep-blue" asset-base="/licensed-device-art/"
  time="00:01" browser="safari" address="shop.example">
  <iframe title="App preview" src="/sample-app/"></iframe>
</ds-device-bezel>
```

There are 20 variants of iPhone 17 Pro Max, iPhone 17 Pro, iPhone 17, iPhone Air, iPad Pro 13, iPad Pro 11 and iPad mini. `BEZELS` exports their sizes. An app on Design system 1 inside takes the phone scale by itself, as on a real phone.

| Attribute | What it does |
| --- | --- |
| `asset-base`, `chrome-assets` | The folders with the device artwork and the status icons. |
| `browser="safari"`, `address` | Adds the mobile browser bar. |
| `edge-to-edge` | Runs the page under the status bar. |
| `static` | An illustration: nothing inside can be pressed. Add `role="img"` and an `aria-label`. |
| `network`, `dual-sim`, `battery`, `time` | What the status bar shows. |

### Screen

`ds-screen` lays a display's surface over what it holds: a fine pixel grid, a soft band and still grain. `--ds-screen-opacity` sets its strength and `--ds-screen-pixel` the grid's pitch. It stands still with reduced motion.

```html
<ds-screen style="border-radius:inherit">
  <img src="/app.webp" alt="The app on a sample day">
</ds-screen>
```

## App chrome

<doc-platform-examples mode="chrome"></doc-platform-examples>

`ds-app-chrome` draws the bars on their own. `kind` is `macos`, `macos-compact`, `safari`, `chrome`, `edge`, `ios`, `ipados`, `safari-ios`, `chrome-android` or one of the [app and chat frames](/extensions/viskit/scenes/).

```html
<ds-app-chrome kind="ios" time="00:01"></ds-app-chrome>
<ds-app-chrome kind="safari" label="Orders" address="shop.example"></ds-app-chrome>
```

Controls do nothing until you add `interactive`. They then send `chrome-action`, with the request in `detail.action`, and the scene decides what happens. `favicon`, `backAvailable` and `forwardAvailable` complete a browser bar. The bars keep each platform's own type and sizes.

## App content

Load the real application in an iframe, or mount its published kit: the app's own code on sample records, with no sign-in and no live data. A screenshot cannot serve as an interactive demo. Keep captions, playback and downloads outside the frame.

```ts
import { appFrame } from '@0001-labs/design-system-1/extensions/viskit';

const response = await fetch('/kit/latest.json');
if (!response.ok) throw new Error('The app is unavailable.');
const kit = await response.json();
const frame = appFrame({ title: 'Orders', kit, options: { path: '/orders' } });
document.querySelector('ds-window')!.replaceChildren(frame);
```

For a bundle of your own, pass `entry: '/review/app.js'` in place of `kit` and `options`. The frame can run scripts and cannot reach account storage.

Constraint C023 checks windows and device bezels for hand-built screens and controls laid over an app. Mark a bare viewport with `data-ds-showcase` to check it too.
