---
title: AppLike
description: Optional controls for building applications with Design system 1.
---

AppLike adds loading indicators, spacing handles and the Ask face to Design system 1, with the components that one application each needed: Badge, Composer, Container, Form, Gap, Grid, Image, Panel, Token and Token field. It is open source and included in the same package. Import only the components your application uses; the core bundle does not load AppLike.

```ts
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-loading';
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-spacing-handle';
import '@0001-labs/design-system-1/extensions/applike/2-core/ds-badge';
```

Each component keeps its layer folder under `extensions/applike`: `2-core`, `3-unit` or `4-page`. Sync 1 copies them to the same layer folders as the core components, so a product's `components` list names them the same way.

[Badge](/extensions/applike/badge/) · [Composer](/extensions/applike/composer/) · [Container](/extensions/applike/container/) · [Form](/extensions/applike/form/) · [Gap](/extensions/applike/gap/) · [Grid](/extensions/applike/grid/) · [Image](/extensions/applike/image/) · [Panel](/extensions/applike/panel/) · [Token](/extensions/applike/token/) · [Token field](/extensions/applike/token-field/)

## Loading indicators

`ds-loading` supplies an accessible loading label and the shared spinner. Set `label` to describe the pending action; keep request state and recovery in the application.

## Spacing handles

`ds-spacing-handle` and `bindSpacingHandle` provide pointer and keyboard spacing interactions. A drag previews continuously, commits on release, and cancels without saving. The application owns its document and accepted values.

## Ask

`ds-ask` is the shared interaction face. Speech, commands, models, permissions and application data are supplied by the application.

## Application storage

[Chat surfaces](/extensions/applike/mcp/) connect the application's own components to an MCP Apps host, with host appearance, tool results, model context and teardown. Import `McpSurface` from `extensions/applike/mcp-surface`; the application supplies its SDK and keeps record persistence and authorization.

IndexedDB is a browser storage capability, not a visual component. Keep account-scoped snapshots, live refresh, pending edits and conflict recovery in the application that owns the records.

## Examples

[Loading indicators](/extensions/applike/preview/?component=loading-indicator) · [Spacing handles](/extensions/applike/preview/?component=spacing-handle) · [Application storage](/extensions/applike/preview/?component=indexeddb)
