---
title: Date picker
description: A field that opens a small month to choose one day or a range, with times when they matter.
---

A field one control high with its value written in it. Pressing it opens a small month. It is `ds-calendar` with `picker`, and sends its value with a form like an `input`.

<doc-component-example example="calendar-picker"></doc-component-example>

```html
<form>
  <ds-calendar picker name="when" label="When" literal min="2026-10-01"></ds-calendar>
</form>
```

```js
picker.addEventListener("change", event => console.log(event.detail.value));
```

## Choosing

The first press chooses a day. The next press ends a range from it, before or after, and closes the panel. Pressing the same day twice, or leaving after one press, keeps one day. A person can also type a day, such as `2026-10-21` or “Oct 21, 2026”. **Time** adds a time to each day, and **Clear** empties the field.

A month on the page chooses the same way with `selectable`:

<doc-component-example example="calendar-range" compact></doc-component-example>

```html
<ds-calendar compact selectable day-width="2" value="2026-10-14/2026-10-20"></ds-calendar>
```

## The value

The value is ISO 8601, and the field writes it in the reader's language.

| Value | Shown |
| --- | --- |
| `2026-10-21` | Oct 21, 2026 |
| `2026-10-21/2026-10-24` | Oct 21 – 24, 2026 |
| `2026-10-21T09:00/2026-10-21T10:00` | Oct 21, 2026, 9:00 – 10:00 AM |

`change` carries `{ value, previous, start, end }`. While a range has only its first day, `end` is empty. `readDateValue`, `writeDateValue` and `parseTypedDay` read and write the value from code.

## Options

| Attribute | What it does |
| --- | --- |
| `min`, `max` | The days a person may choose. |
| `single` | One day only. The first press chooses it and closes the panel. |
| `time` | A time with each day. |
| `required` | The form needs a value, and Clear is left out. |
| `placeholder` | The words before a day is chosen, “Choose a date” by default. |
| `length` | Writes a day `short`, `medium` or `long`. |
| `disabled`, `open` | The field cannot be opened, or its panel is open. |

Set `dayAllowed` to a function to leave out more days, such as those a booking has no room left. `--ds-calendar-picker-width` sets the field's width.

## Keyboard

Enter, Space or the down arrow opens the panel on the chosen day or today. The arrow keys move a day or a week, Page Up and Page Down a month, and with Shift a year. Enter chooses. Escape closes the panel and returns to the field.

See [Calendar](/3-unit/calendar/) for months and schedules, and its [reference](/3-unit/calendar-reference/) for every attribute, event and part.
