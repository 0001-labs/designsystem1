---
title: Loading indicator
description: A bar, a spinner or a working mark for something that is still going on.
---

Shows that the application is waiting. It never stands for elapsed time or a percentage: use a [Progress indicator](/2-core/progress/) when the amount is known. Mount it while work is pending and remove it after.

<doc-component-example example="loading"></doc-component-example>

```html
<ds-loading label="Loading document"></ds-loading>
<ds-loading variant="spinner"></ds-loading>
<ds-activity active role="status">Checking the changes</ds-activity>
```

## Choose one

| Kind | Use it for | Size |
| --- | --- | --- |
| Loading bar | A page or a region | Three squares wide, two pixels high |
| Spinner | A button, a field or a small area | One square, or one control high inside a button or field |
| Activity mark | Named work, such as a check that is running | One square, with its words beside it |

```ts
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-loading';
import '@0001-labs/design-system-1/ds1/2-core/ds-activity';
```

## Loading bar and spinner

| Name | Kind | What it does |
| --- | --- | --- |
| `label` | Attribute | Names the operation. Empty reads the shared word “Loading”. |
| `variant` | Attribute | `bar` (the default) or `spinner`. |
| `gradient` | Attribute | Draws it in the shared palette. |
| `--ds-loading-width`, `--ds-loading-fill`, `--ds-loading-duration` | Token | A bar's width, fill and time across. |
| `--ds-loading-size` | Token | A spinner's size. |

Both follow the text colour around them. With reduced motion the bar stands full at lower strength and the spinner is a still ring. The element is a `role="status"` with `aria-busy="true"`, so write what is happening: “Opening document”.

## Activity mark

<doc-component-example example="activity"></doc-component-example>

Set `active` only while work is running, and remove it for a question, failure, pause or completion. Without it the mark rests. The words in the slot name the operation, and `role="status"` announces them; the mark itself is hidden from assistive technology. With reduced motion the mark stays still.

`--ds-activity-color` sets the mark's ink, the text colour by default.

Use a [Message](/2-core/message/) for explanations, failures and actions.
