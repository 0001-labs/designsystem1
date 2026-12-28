---
title: Calendar
description: Days on whole squares, as a month, a week, a day, a timeline of weeks or a grid of activity.
---

`ds-calendar` draws events on days. Start with a month, and choose another view when the work is shorter or longer. For a form field, use the [Date picker](/3-unit/date-picker/).

<span id="picker"></span>

<doc-component-example example="calendar"></doc-component-example>

```html
<ds-calendar month="2026-10" selectable week-numbers></ds-calendar>
```

```js
const calendar = document.querySelector("ds-calendar");
calendar.events = [
  { title: "Design review", start: "2026-10-03", time: "10:00", color: "var(--ds-zenith-blue)" },
  { title: "Launch", start: "2026-10-12", end: "2026-10-14", color: "var(--ds-apple-green)" },
];
```

## Choose a view

| View | Use it for | Set |
| --- | --- | --- |
| Month | Events by date | The default |
| Compact month | A small month, or twelve in a year | `compact` |
| Week or day | Hours and full days | `view="week"` or `view="day"` |
| Swimlane | Work that runs for weeks or months | `view="swimlane"` |
| Activity | Which days something happened | `activity` |

`views` puts Day, Week, Month and Swimlane in the header. Give it a list to offer only some, such as `views="month swimlane"`.

<doc-component-example example="calendar-swimlane"></doc-component-example>

<doc-component-example example="calendar-activity" compact></doc-component-example>

## Events

Set `events` as a property.

| Field | What it is |
| --- | --- |
| `title` | What happens. |
| `start`, `end` | The first and last day, `YYYY-MM-DD`. |
| `time` | When it starts. |
| `color` | A colour from the palette. |
| `count` | How much it counts for in `heat`. |
| `id` | Anything the page needs back. |

An event over several days is one bar. When a day has more events than lines, its last line says `+2`, and pressing it shows them all. For a total or a note under each date, set `daySummaries` to a map from day to text.

`event-press` and `day-press` say what a person pressed. `navigate` says which month they moved to.

## Heat

`heat` lights each day by how much happens on it. The busiest day sets the scale, or `heat-max` fixes it so months can be compared.

<doc-component-example example="calendar-heat" compact></doc-component-example>

## On a phone

When seven days do not fit, one day is wide and the others narrow. Pressing a narrow day widens it. Nothing on the page moves sideways. Add `fixed` to keep the same height in every month and view.

## Days and languages

A day stays on its date in every time zone. The week starts where the reader's language starts it, or as `week-start` says. Month and weekday names follow the language. `min`, `max` and `dayAllowed` limit the days a person may choose.

## Keyboard

| Key | What it does |
| --- | --- |
| Arrow keys | A day, or a week |
| Home, End | The week's first or last day |
| Page Up, Page Down | A month, or a year with Shift |
| Enter, Space | Presses the day |

The calendar is a grid with one Tab stop, and each day is named by its whole date and its events. Pressing the title opens the months of the year and then the years. A sideways swipe does what the arrows do.

The [reference](/3-unit/calendar-reference/) has every attribute, event, part and token, and how to add a view of your own.

<doc-constraint-list component="ds-calendar"></doc-constraint-list>
