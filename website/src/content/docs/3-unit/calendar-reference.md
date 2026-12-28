---
title: Calendar reference
description: Every attribute, property, event, method, part and token of ds-calendar.
---

Look up a detail here after reading [Calendar](/3-unit/calendar/) or [Date picker](/3-unit/date-picker/).

## A view of your own

A name in the list that the calendar does not draw is the page's own view. Chosen, the calendar keeps its header (the title from `monthHeading`, or the month's, and the arrows moving a month, with `navigate` saying so) and shows what the page put in the slot of that name, as wide as the month, in place of the days. The page reads the month from `shownMonth` and draws its own content, such as a chart of the months, under the same header.

```html
<ds-calendar views="month swimlane earnings">
  <div slot="earnings">…</div>
</ds-calendar>
<script type="module">
  const calendar = document.querySelector("ds-calendar");
  calendar.viewNames = { month: "Calendar", earnings: "Earnings" };
</script>
```

`monthHeading` writes the title in your own words, from the month and the view shown.

## A swimlane

`swimlane-all` shows every event in one timeline, and events without a start are named by `undated-label`. `swimlane-hug` fits the height to the rows. `swimlaneBars(events, weeks)` gives the rows and weeks each event takes, for a legend of your own.

## A picture or a shorter note

A child with `slot="day-2026-10-14"` shows a shorter version of that day's summary, or a picture. Keep the full meaning in `daySummaries`, which is what the calendar reads aloud, and leave controls outside the slot.

## Attributes

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `month` | string | The value's month, or today's | The month shown, `YYYY-MM`. |
| `value` | string | `""` | The selected day or range; in a picker, with or without times. |
| `selectable` | boolean | `false` | Pressing a day selects it, or ends a range. |
| `picker` | boolean | `false` | A field that opens the small month. |
| `compact` | boolean | `false` | One square per day. |
| `day-width` | number | `4` (`1` compact) | Squares per day, fewer where seven do not fit. |
| `view` | string | `month` | `month`, `week`, `day` or `swimlane`. |
| `views` | boolean or list | `false` | Day, Week, Month and Swimlane in the header, or the views to offer, in order; a name it does not draw is the page's own view, in the slot of that name. |
| `date` | string | Today, or the month's first | The day the week or day view shows. |
| `lines` | number | `2` | Lines of events under a date. |
| `week-numbers` | boolean | `false` | The week's number on its first day. |
| `fixed` | boolean | `false` | Always six weeks, and every view at that height. |
| `activity` | boolean | `false` | Activity squares: weeks across, the days down them as quiet squares. |
| `months` | number | `1` | How many months activity draws from `month`. |
| `outside-days` | boolean | `false` | The days of the months before and after, in the title grey. |
| `heat` | boolean | `false` | Light each day by how much happens on it. |
| `heat-max` | number | The busiest day shown | The amount that lights a day fully. |
| `no-header` | boolean | `false` | Leave out the title and arrows. |
| `no-today` | boolean | `false` | Leave out the Today button. |
| `min`, `max` | string | — | The days a person may choose. |
| `week-start` | string | The language's | The week's first day. |
| `today` | string | The reader's today | The day drawn as today. |
| `label` | string | The month (a picker: "Date") | The grid's or the picker's name; `literal` shows it as written. |
| `name` | string | — | The form field's name. |
| `placeholder` | string | "Choose a date" | A picker's words before a day is chosen. |
| `length` | string | `medium` | How a picker writes a day. |
| `single` | boolean | `false` | A person chooses one day, not a range. |
| `time` | boolean | `false` | A picker chooses a time with each day (Time). |
| `required` | boolean | `false` | A form needs a value; Clear is left out. |
| `disabled` | boolean | `false` | A picker cannot be opened. |
| `open` | boolean | `false` | A picker's panel is open. |

Properties only: `events`, the days' events; `viewNames`, `Record<string, string>`, the words for each view in the switch; `monthHeading`, `(month: Date, view: string) => string`, the month view's title and a page's own view's; and `dayAllowed`, `(day: string) => boolean`, the days that may be chosen between `min` and `max` .

| Event | Detail | What it means |
| --- | --- | --- |
| `day-press` | `{ day, events }` | A day was pressed, or chosen with Enter or Space. Cancel it to keep a selectable calendar's value. |
| `change` | `{ value, previous, start, end }` | A person selected a day, or the end of a range. |
| `input` | `{ value, previous, start, end }` | A picker's value changed, the same moment as `change`. |
| `ds-calendar-toggle` | `{ open }` | A picker's panel opened or closed. |
| `event-press` | `{ event, day }` | An event was pressed (in a month). |
| `navigate` | `{ month }` | A person moved to another month. |

| Method | What it does |
| --- | --- |
| `previousMonth()`, `nextMonth()` | Moves a month, as the arrows do. |
| `showToday()` | Brings today's month into view. |
| `showMonth(month)` | Shows a month (`ds-calendar`). |
| `clear()` | Empties the value, as Clear does, and fires `change`. |
| `show()`, `hide()` | Opens or closes a picker's panel. |

| Part | What it is |
| --- | --- |
| `header`, `title`, `previous`, `next`, `today` | The title row and its buttons. |
| `picks`, `pick`, `foot`, `clear` | The months or years, one of them (with `selected` and `today`), and Clear's row and button. |
| `grid`, `weekdays` | The grid and its weekday names. |
| `day`, `week`, `event`, `more` | A month's days, weeks, events and the `+2` line; a day also carries `today`, `selected` and `heat`. |
| `swimlane`, `months`, `dates`, `scroll` | A swimlane, its months and week dates over the weeks, and the rows that scroll past a fixed height. |
| `activity` | Activity squares; their days are `day` (with `today` and `filled`) and their weekdays `weekdays`. |
| `own-view` | Where a page's own view is drawn, from its slot. |
| `trigger`, `popover`, `field`, `options`, `clear` | A picker's field, its panel, a row of a day or a time to type, and Time and Clear. |

| Custom property | Default | What it sets |
| --- | --- | --- |
| `--ds-calendar-today` | `var(--ds-red-for-blood)` | Today's disc. |
| `--ds-calendar-selected` | `var(--ds-sharp-blue)` | The selected day and a range's ends; the band between is it at 16%. |
| `--ds-calendar-event-radius` | `var(--ds-radius)` | Exposed event corners; shared edges and continuations stay square. |
| `--ds-calendar-event-fill` | The fill (Apple green on activity squares) | An event without a colour. |
| `--ds-calendar-line` | `1px solid var(--ds-border-color)` | A month's lines. |
| `--ds-calendar-picker-width` | Its words' width | A picker's field. |
| `--ds-calendar-heat-1` … `-4` | The accent's four steps | Heat's fills. |
| `--ds-calendar-heat-ink-1` … `-4` | The ink, or white on the dark steps | The date on each step. |
