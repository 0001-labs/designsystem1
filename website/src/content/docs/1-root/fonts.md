---
title: Fonts
description: The type tokens components read, how to set your own typeface, and why arrows come from Inter.
---

Components read their typeface from tokens. Without a typeface of your own they use the reader's system font.

| Token | Used for |
| --- | --- |
| `--ds-typeface-regular` | Text and controls |
| `--ds-typeface-medium` | Headings |
| `--ds-typeface-mono` | Code |
| `--ds-typeface-regular-jp`, `-zh-hans`, `-zh-hant` | Japanese, Simplified and Traditional Chinese, chosen by the page's language |

To use another typeface, load it and set the tokens. Keep `"Inter Arrows"` first.

```css
:root {
  --ds-typeface-regular: "Inter Arrows", "My Font", system-ui, sans-serif;
}
```

An added typeface may stand a little high or low on its line. [Correct it once](/1-root/constraints-reference/#a-face-you-add), in its `@font-face`.

## Japanese and Chinese

The stacks use Noto Sans when the page has it, then the system's fonts. Import `ds1/1-root/cjk.css` to load Noto Sans from Google Fonts, which sends only the characters a page shows. If your security policy blocks other hosts, serve Noto Sans yourself under the same family names.

## Inter arrows

Every arrow is drawn by Inter, so arrows look the same in every typeface: 26.2% → 5.5%. The package's stylesheets include a 2 KB subset with 36 arrows. It is embedded, so it needs no preload.

A page without the stylesheets can import `ds1/1-root/inter-arrows.css` and put the face first in its own stacks. If a content policy blocks embedded fonts, the browser uses the packaged file instead. The [constraint check](/1-root/constraints/) names any text whose stack does not start with Inter Arrows. The Swift package and MailKit do the same.

Keep `ds1/1-root/fonts/Inter-LICENSE.md` with copies of the subset (SIL Open Font License 1.1).
