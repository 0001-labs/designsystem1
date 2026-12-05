# Design system 1

A complete set of building blocks for keeping your design consistent.

```sh
npm install @0001-labs/design-system-1
```

```js
import '@0001-labs/design-system-1/styles'
import '@0001-labs/design-system-1/ds1/2-core/ds-button'
```

```html
<ds-button>Save</ds-button>
```

[Documentation](https://designsystem1.com/) · [MIT code license](LICENSE)

Third-party fonts have their own licenses.

Once a day a page tells designsystem1.com its address, the package version and which components it drew, so the version in use can be tracked. It never sends anything about the person visiting, and pages on localhost send nothing. Turn it off with `<meta name="ds1-live" content="off">`.

Optional open-source extensions share the same components and tokens:

- **Native** — the Swift package in `native/`; Android is coming soon.
- **MailKit** — email rendering, `extensions/mailkit`.
- **VisKit** — device, window and app presentation, `extensions/viskit`.
- **Flair** — letters and grid pieces built from small parts of motion, ready, combined or generated from a seed, `extensions/flair`.
- **AppLike** — application controls and the components one application each needed, `extensions/applike`.

Import an extension explicitly, for example:

```js
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-loading'
```

The core bundle does not load extensions or application backends. React apps use the same `ds-*` elements.

[Extensions](https://designsystem1.com/extensions/)

## Component ownership

In the source checkout, `vp run components:find "DS coSzdm" --simulate-removal` traces Button through dedicated files, shared records and source references. It reports imports that would break, without deleting files. `vp run components:check` validates the references against the authoritative `.id` registry.

Dedicated files live in ID-prefixed folders, such as `ds1/2-core/coSzdm-button/`, with descriptive filenames. Files inherit ownership from that folder; shared modules stay outside. Shared records and search matches need review, not whole-file deletion. The scan covers this checkout, not live editor pages or other products. Keep the allocation reserved after removal. Published import paths remain supported through generated package exports.
