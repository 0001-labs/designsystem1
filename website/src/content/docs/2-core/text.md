---
title: Interface text
description: Interface copy from a translation key and long-form writing in native HTML, with lines on the grid.
---

A line of interface copy from a translation key, with the key as its English fallback. Its tone, size, weight and wrapping work alike for a key and for text someone wrote.

## Design examples

<doc-component-example example="text-editorial"></doc-component-example>

<doc-component-example example="text-statuses"></doc-component-example>

## Try it

<doc-component-example example="text"></doc-component-example>

## Translation keys

Slot content is both the key and the fallback: `<ds-text>Save</ds-text>`. The `text` attribute is another way to provide the key. Configure languages and load words before displaying translated content.

Text a person wrote, such as a list's name or an item, is `literal`: it is shown as it stands and never looked up.

## Headings and messages

The element reads as plain text. For a heading, give it a role and a level:

```html
<ds-text role="heading" aria-level="2" size="heading">Settings</ds-text>
```

A message that reports a failure is announced with `role="alert"`:

```html
<ds-text wrap tone="danger" role="alert">Could not save your changes</ds-text>
```

A warning that asks for care before something goes wrong takes the warning tone: Orange on dark paper, and Orange's dim brown on light paper, where Orange itself is too light to read.

```html
<ds-text wrap tone="warning">Your trial ends in three days</ds-text>
```

Like any element, a hidden one stays out of the page: `<ds-text hidden>` is not drawn.

## Links

A destination is a link and an action is a button. Every link is a real `<a href>`, so a new tab, Copy link and Enter all work.

<doc-component-example example="link-reading"></doc-component-example>

```html
<a class="ds-link" href="/icons/">Browse the icons</a>
<a class="ds-link ds-link--plain" href="/4-page/footer/">Footer</a>
```

`.ds-link` in `controls.css` keeps the surrounding text colour, with a hairline 2px below the letters. The line turns to full ink under the pointer, and keyboard focus makes it 2px. `ds-link--plain` shows the line only on keyboard focus: use it in navigation and labelled lists. Inside `data-ds-text` a plain `<a>` needs no class.

| Token | Default | What it sets |
| --- | --- | --- |
| `--ds-link-color` | The text's colour | The link's ink. |
| `--ds-link-visited-color` | `--ds-text-color-muted` | The ink of a visited link. |
| `--ds-link-line-color` | The ink at 40% | The underline at rest. |
| `--ds-link-hover-line-color` | The ink | The underline under the pointer. |

To disable a link, remove its `href` and set `role="link"` and `aria-disabled="true"`. For a link that looks like a button, give [Standard button](/2-core/button/#navigation-and-forms) an `href`.

## Interface copy and writing

Copy in an application's interface (labels, messages, titles) uses `ds-text`, or the `.ds-text` classes where the page has no scripts. Long-form and marketing writing stays in native HTML under `data-ds-text`.

## Long-form writing

Articles, help pages and a landing page's story stay in native headings, paragraphs, lists, links, quotes, code, rules and simple tables. Mark the element that holds the writing with `data-ds-text`, and `text.css` draws everything inside it on the grid.

```html
<link rel="stylesheet" href="/ds1/component-tokens.css" />
<link rel="stylesheet" href="/ds1/text.css" />

<article data-ds-text>
  <h1>A small reading room</h1>
  <p>A quiet space starts with a few things: daylight, a place to sit and something worth reading.</p>
  <h2>What it needs</h2>
  <ul>
    <li>A chair by the window</li>
    <li>A shelf at arm's length</li>
  </ul>
</article>
```

### The measures

Every line is one square. One square stands between two blocks, and two before a heading.

| Element | Draws |
| --- | --- |
| `h1` | 20px on two squares, in the medium face |
| `h2`, `h3` | 17px and 15px on one square, in the medium face |
| `h4`, `h5`, `h6`, `p`, `li`, `td`, `th` | 14px on one square |
| `a` | Underlined, in the text colour |
| `strong`, `b`, `th`, `dt` | The medium face |
| `ul`, `ol` | Items edge to edge, indented one square |
| `blockquote` | Indented one square, with a hairline at its side |
| `code`, `kbd`, `samp` | 13px in the code face on the fill, with 4px corners |
| `pre` | 13px in the code face, a square of room inside a hairline frame |
| `hr` | A hairline that takes no room |
| `table` | In the docs, cells share single grid lines and text starts 4px in. Drag a divider to resize a column. |
| `img`, `video` | No wider than the writing, with 4px corners |

The sizes follow `--ds-sf`, and the colours and faces come from the component tokens, so dark mode and the page's scale apply without a second sheet.

### Leaving a part out

An example, a component or a code frame inside the writing that draws itself carries `data-ds-not-text`. The block still takes its square of room, and nothing inside it is drawn by the sheet.

```html
<article data-ds-text>
  <p>Try the control:</p>
  <div data-ds-not-text>
    <ds-button primary>Save</ds-button>
  </div>
</article>
```

### Changing it

Each rule is as strong as one attribute, so one class in the page's own stylesheet overrides it. The heading sizes have base tokens: `--ds-display-text-size` (20px) for `h1`, `--ds-text-h2-size` (17px) and `--ds-text-h3-size` (15px), and `--ds-code-text-size` (13px) for code.

### Writing it

[Aa](https://aa.0001.dev) is the text editor that goes with Design system 1. It draws what a person writes with these same measures and stores it as Markdown, so writing in an app and reading it on a page look the same.

### Loading it

`one.css` and `controls.css` carry the text layer. For the layer alone, import `@0001-labs/design-system-1/ds1/1-root/text.css` with the component tokens (`component-tokens.css`).

## Keep markup outside the text

The component reads and replaces its slot text. Put an icon next to `ds-text` in a row rather than nesting markup inside it.

[Languages](/1-root/languages/) · [Row](/3-unit/row/) · [Fonts](/1-root/fonts/)

## Contrast

See the [Interface text reference](/2-core/text-reference/) for API and cut words fade.

<doc-constraint-list component="ds-text"></doc-constraint-list>
