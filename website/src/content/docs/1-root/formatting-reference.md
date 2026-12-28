---
title: Formatting reference
description: Details and options for Formatting, to look up after reading the guide.
---

Read the [Formatting](/1-root/formatting/) guide first.

## Locale tags

`localeTag(language?)` gives the locale a language formats in: the language with the region it is most read in.

| Language | Locale |
| --- | --- |
| `da` | `da-DK` |
| `de` | `de-DE` |
| `en` | `en-US` |
| `es` | `es-ES` |
| `fi` | `fi-FI` |
| `fr` | `fr-FR` |
| `is` | `is-IS` |
| `it` | `it-IT` |
| `ja` | `ja-JP` |
| `ko` | `ko-KR` |
| `nb` | `nb-NO` |
| `nn` | `nn-NO` |
| `no` | `no-NO` |
| `pt` | `pt-PT` |
| `pt-BR` | `pt-BR` |
| `sv` | `sv-SE` |
| `zh` | `zh-CN` |

`pt` is Portugal's Portuguese; `Intl` alone would read a bare `pt` as Brazil's. A tag with its own region or script keeps it (`en-GB`, `da_DK` gives `da-DK`), a language outside the list passes through (`nl`), and anything the runtime cannot read formats in `en-US`. The table is `LOCALE_TAGS`.

### A product's own region

When a product's readers expect another region, set it once at startup:

```javascript
import { configureFormat } from "@0001-labs/design-system-1";

configureFormat({
  locales: { en: "en-GB" },   // English dates day first: "17 Oct 2026"
  timeZone: "Europe/Copenhagen",
});
```

`timeZone` is the zone dates and times are shown in unless a call names one. Without it, the runtime's own zone applies; a Worker's is UTC.

## Relative time

`formatRelativeTime(value, options?)` says how long ago, or how far ahead, a moment is, in the unit that reads best:

| How far | Written |
| --- | --- |
| under 45 seconds | now |
| under 45 minutes | 3 minutes ago |
| under 22 hours, or on the same day | 5 hours ago |
| under a week | yesterday, 3 days ago, tomorrow |
| under 26 days | last week, 3 weeks ago |
| under 335 days | last month, 4 months ago |
| more | last year, 2 years ago |

Days are calendar days, so "yesterday" is the day before today, in the time zone of the call or `configureFormat`. A date without a time counts days from today: `formatRelativeTime("2026-10-16")` on 17 October is "yesterday", and today's date is "today".

| Option | Default | What it does |
| --- | --- | --- |
| `now` | the present | The moment it is measured from; pass it when a view ticks or in a test |
| `unit` | the one that reads best | Always count in `second`, `minute`, `hour`, `day`, `week`, `month`, `quarter` or `year` |
| `numeric` | `auto` | `auto` writes "yesterday" and "now"; `always` writes "1 day ago" and "0 seconds ago" |
| `style` | `long` | `short` ("3 min. ago") or `narrow` |
| `timeZone` | as dates | The zone whose calendar decides what "yesterday" is |
| `language` | the current language | |

`relativeTimeUnit(value, now?, timeZone?)` gives the count and unit alone (`[-3, "minute"]`), for a product that writes its own sentence around them.

## Kept formatters

Each formatter is made once per locale and options, then kept, so formatting in a long list costs one `Intl` object, not one per row. For options the functions above do not cover, take the kept formatter itself:

```javascript
import { dateFormatter } from "@0001-labs/design-system-1";

dateFormatter({ weekday: "long" }).format(at); // "Saturday", "lørdag" in Danish
```

`dateFormatter`, `numberFormatter`, `relativeTimeFormatter` and `listFormatter` take their `Intl` options and `language`. `dateFormatter` applies the time zone from `configureFormat` unless the options name one.

## On a server

The module has no browser code: it runs in a Worker, in Node and in Convex as it does in a page. A server's current language is nobody's in particular, so name the request's language on each call:

```javascript
formatMoney(order.amount, order.currency, { minor: true, language: request.language });
```

## Importing it alone

A page that needs the formatting without the components imports the language runtime:

```javascript
import { formatMoney } from "@0001-labs/design-system-1/ds1/1-root/i18n";
```

Every module in `1-root/` type-checks under `strict` with the DOM libraries alone (`dom` and `dom.iterable`, no bundler's types)..
