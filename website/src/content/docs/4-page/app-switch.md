---
title: App switcher
description: "The app's name at the start of its bar, opening a menu of the family's other apps so every app in a family starts its header the same way."
---

The app switch is the name at the start of an app's bar. On its own it is a link home, one control high, in the regular face. Given the apps of its family, it opens a menu of them under the name: on hover and focus with a pointer, on the first tap on a touch screen, and Escape closes it and returns focus to the name. The app you are in is marked as the current page, so a person always sees where they stand among the family's apps.

[App frame](/4-page/app/) draws one by itself when it is given `apps`, and a site puts one in [Header](/4-page/header/)'s `brand` slot, so an app and its site open with the same name and the same menu. The list of apps belongs to the family, not to Design system 1: keep it in one place and hand the same list to every app.

## Use it

```html
<ds-header variant="app">
  <ds-app-switch slot="brand" name="Notes" home="/"></ds-app-switch>
  <a href="/">Today</a>
  <a href="/archive">Archive</a>
</ds-header>
<script type="module">
  document.querySelector("ds-app-switch").apps = [
    { name: "Notes", href: "https://notes.example" },
    { name: "Mail", href: "https://mail.example" },
  ];
</script>
```

## Properties

| Property | Attribute | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `name` | `string` | `""` | The app's name, shown as the link |
| `home` | `home` | `string` | `"/"` | Where the name leads |
| `apps` | | `{ name, href }[]` | `[]` | The family's apps; with none, the switch is a plain link |

## Parts

`brand` is the name, `switch` holds the name and the menu, `apps` is the menu. App frame exports all three, so `ds-app::part(brand)` keeps working.
