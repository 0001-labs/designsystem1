---
title: Components
description: Every component by family, with the HTML it starts from and the tag that draws it.
---

Find a component by what it does. Each family gathers the pieces that share a job, and every piece starts from an ordinary HTML element: a Number input is an `input`, a Data table is a `table`. Use the plain element when it is enough, and the component when it needs the behaviour described in its guide.

<doc-component-directory></doc-component-directory>

## How they are built

The families are for finding things. The source is sorted by how a piece is made: [Core](/2-core/overview/) holds single pieces, [Unit](/3-unit/overview/) puts them together and [View](/4-page/overview/) arranges a screen. The layer decides the import path, such as `ds1/2-core/ds-button`.

## Being replaced

Components in the last family still work, and every import stays until the products using them have moved. Choose something else in new work: a plain `section` for a static group, a link or [Standard button](/2-core/button/) for something to press, a [Message](/2-core/message/) for a status, native `form` and `img` elements, and CSS `gap` and `grid` for space and columns.
