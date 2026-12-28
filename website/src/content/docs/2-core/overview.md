---
title: Core
description: Individual reusable controls built on the shared foundations.
next:
  label: Avatar
  link: /2-core/avatar/
---

<doc-layer-showcase number="2"></doc-layer-showcase>

Core contains the individual pieces you place in an interface. Each component has one focused job, a public API and states that can be understood on their own. They use Root’s type, colour and scale rather than introducing a separate design language.

## Choose a piece

| Need | Components |
| --- | --- |
| Trigger an action or choose a state | [Standard button](/2-core/button/), [Checkbox](/2-core/checkbox/), [Radio button](/2-core/radio/), [Switch](/2-core/switch/), [Cycle button](/2-core/cycle/). |
| Enter a value | [Text input](/2-core/input/), [Number input](/2-core/number/), [File picker](/2-core/file-picker/), and in Unit a [Select field](/3-unit/select/) or a [Date picker](/3-unit/date-picker/). |
| Communicate or identify | [Interface text](/2-core/text/), [Icon](/2-core/icon/), [Avatar](/2-core/avatar/), [Text tag](/2-core/tag/), [Tooltip](/2-core/tooltip/). |
| Show data or a state | [Chart](/2-core/chart/), [Progress indicator](/2-core/progress/), [Loading indicator](/2-core/loading/), [Message](/2-core/message/). |

Icon includes the rendering component and its [SVG collection](/2-core/icon/). The drawings support that component; they are not another numbered layer.

## Use the public API

Import and register the component before using its custom element. Configure documented properties, attributes, slots and scoped tokens; listen for its events to connect application behavior. A native button or field retained inside a component keeps the browser’s keyboard and form semantics. Follow the individual page for controlled state, disabled behavior and accessibility requirements.

## Compose upwards

Use [Root](/) for shared foundations. Combine Core pieces into a [Unit](/3-unit/overview/) when they need a common interaction or layout, then arrange units in a [View](/4-page/overview/).
