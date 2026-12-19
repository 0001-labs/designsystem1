---
title: Fonts
description: Compare Inter arrows in the system typefaces and try Olivetti Dot.
---

<doc-font-catalog></doc-font-catalog>

## Using the system fonts

The npm package includes Inter Arrows and Iosevka Extended. It uses a system font for interface text. Import the package stylesheet to load the fonts and typography tokens.

Use `--ds-typeface-regular` for body text, `--ds-typeface-medium` for headings and `--ds-typeface-mono` for code. Components also keep Inter arrows when you change a typeface token.

### Japanese and Chinese

The Japanese and Chinese stacks start with Inter Arrows. For Japanese, Simplified Chinese and Traditional Chinese, the respective tokens are `--ds-typeface-regular-jp`, `--ds-typeface-regular-zh-hans` and `--ds-typeface-regular-zh-hant`. The page language selects the stack. Each includes Noto Sans and system fonts for that language.

A product that shows Japanese or Chinese and wants Noto Sans everywhere adds `cjk.css` (`ds1/1-root/cjk.css`, Sync 1's `"cjk": true` on `root` or `tokens`). It loads Noto Sans JP, SC and TC from Google Fonts, which cuts each into `unicode-range` slices so a page downloads only the characters it shows, and stops the browser from thickening their one weight (`font-synthesis-weight: none`). Noto Sans is under the SIL Open Font License. A page whose security policy keeps other hosts out leaves `cjk.css` out, or serves Noto Sans itself under the same family names, which the tokens then find.

Olivetti Dot is available here as a specimen; it is not loaded by the system stylesheet. Supernatural has no font asset or typeface token yet.

### Inter arrows

In **26.2% → 5.5%**, Inter draws the arrow. The numbers and punctuation keep the text face. The [system fonts above](#system-fonts) show the same line in each face.

`ds1.css`, `styles`, `fonts.css` and `component-tokens.css` load the same 2,156-byte Inter Regular subset. It contains 36 arrows across U+2190–21FF, U+27F0–27FF, U+2900–297F and U+2B00–2BFF. Characters missing from Inter pass to the next face.

The stylesheet embeds the subset for offline use. Skip the preload. If a content policy blocks embedded fonts, the browser tries local Inter Regular, then the packaged file. To preload that file, use the final font URL with `rel="preload" as="font" type="font/woff2" crossorigin`.

Standalone pages can import `ds1/1-root/inter-arrows.css` and put the face before their own text families.

```css
body { font-family: "Inter Arrows", Georgia, serif; }
code { font-family: "Inter Arrows", monospace; }
```

The [constraint check](/1-root/constraints/) measures every arrow a page draws, in text, generated content and fields, and names any whose font stack does not start with Inter Arrows. In the Swift package every `DS1Font` face leaves the arrows to the bundled Inter subset, so a `Text`, button label or field draws them in Inter too.

Keep `ds1/1-root/fonts/Inter-LICENSE.md` with redistributed copies of `Inter-Arrows.woff2` (SIL Open Font License 1.1). MailKit embeds the subset in messages. Mail readers that strip web fonts use their own fallback.
