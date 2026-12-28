---
title: Constraints
description: The rules every piece keeps, seen up close - everything on the squares, nothing on top of anything else, words on the lower sixteen, and a face you add adjusted onto the same line.
---

Constraints are the rules every piece of Design system 1 keeps, so a page never has to be corrected by eye. They are measured in pixels and squares, not judged. Each picture below is drawn with the system's own pieces and magnified under a glass, its pixels ruled in and the rule drawn in blue. Move the pointer over a picture and the glass follows it.

## On the squares

Everything is counted in squares of 20 pixels, multiplied by `--ds-sf` on every screen (see [Scaling](/1-root/scaling/)). Widths are whole squares, heights are whole squares, and gaps are whole squares or half a square at most. Nothing takes a size of its own.

<doc-constraints example="grid"></doc-constraints>

Press G five times to inspect the squares. The `page.scaled-grid` check looks for the shortcut and verifies that whole columns fit the desktop window.

## Text weight

Use Regular (400) or heavier for all text, including display type, labels and placeholders. Give secondary text less emphasis with spacing or colour while keeping its contrast. Thin lines are fine for dividers.

## Decorative numbering

Use the heading or label on its own. Leave sequence numbers off cards, slides and artwork. Dates, amounts, identifiers and real progress indicators carry information and belong with their content.

The inspector checks visible labels and generated counters. The same rule runs in `ds1-check` before release, even without a baseline.

## Motion

Take every time and curve from the tokens. When a person asks for less motion, everything but the fade drops to 0ms by itself, so a component needs no rule of its own.

| Token | Value | For |
| --- | --- | --- |
| `--ds-time-fade` | 120ms | Opacity, also with reduced motion |
| `--ds-time-quick` | 140ms | A control's own part, such as a switch or chevron |
| `--ds-time-move` | 200ms | Something travelling on the page |
| `--ds-time-enter`, `--ds-time-exit` | 380ms, 260ms | Sheets, drawers and toasts |
| `--ds-curve-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Arriving and answering |
| `--ds-curve-move` | `cubic-bezier(0.2, 0, 0, 1)` | Moving between two places |
| `--ds-curve-drop` | `cubic-bezier(0.2, 1, 0.1, 1)` | Settling after a drag |
| `--ds-curve-panel` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets and drawers |

Script reads the same values from `1-root/motion`, and Swift from `DS1Motion`. `ds1-check` counts motion outside the tokens and sizes off the grid: whole and half squares and the measures of the sixteen (1, 3, 4, 16, 19 and 79px) stand on it. Neither count may grow.

## Nothing collides

Two pieces never stand on the same pixels. Rows stack edge to edge with no gap and no overlap; columns stand whole squares apart; a menu stands half a square from the button that opens it. What a piece draws beyond itself goes only where nothing else is:

- a pressed row's layer reaches two pixels past what the row holds, into the spare four above the next row's words, never onto them;
- keyboard focus is ringed two pixels inside a row, so the rings of two rows stacked edge to edge never touch;
- words that do not fit fade over their last square where they are cut; they never run under the next column.

<doc-constraints example="collisions"></doc-constraints>

Anything a person can move lands on whole squares, and never on another piece. While it moves it follows the pointer freely; where it would collide is shown, and on release it lands on the nearest whole squares that are free.

<doc-constraints example="snap"></doc-constraints>

## The sixteen

In a square, words, pictures and controls take the **lower sixteen pixels**, with the spare four above them. A 14px line of text is set on a 16px line box standing against the foot of its square; a 16px icon and a 16px control stand on the same sixteen. Centring in the twenty is wrong: the words would sit two pixels higher than in every other row.

<doc-constraints example="sixteen"></doc-constraints>

| Where | The rule |
| --- | --- |
| A row, one square high | `align-items: flex-end` and a 16px line, so everything ends on the row's bottom line |
| A line on its own: a heading, a date, a label | 4px above it and a 16px line, still one square |
| A square with a rule at its foot: a table cell, a tab bar | 3px above the sixteen, then the 1px rule; never a 19px line |
| Text that wraps | 20px lines, one square a line: the one exception |

## A list on the grid

A list is rows one square high, stacked edge to edge. Across a row, a picture takes the first sixteen of its square, flush with the square's edge; the words begin on the next square, so the square's spare four stand between them. Words without a picture begin on the square's edge. Numbers end on the row's last square in tabular figures, so a column of them lines up digit for digit.

<doc-constraints example="list"></doc-constraints>

Lists, rows and their headers stand on the paper with no fill of their own. Colour is for a meaningful state, such as the open or current row, never decoration across a list.

## Small rules

Under the big rules stand the small ones: a sentence each, kept by one component and measured by its runtime inspector. Each has a code that never changes, so a review can name the rule it finds broken. A component's page lists the rules it keeps.

See the [Constraints reference](/1-root/constraints-reference/) for fault lines, A face you add, correcting a face with the system, checking a page, on every phone and checking it.

<doc-constraint-list></doc-constraint-list>
