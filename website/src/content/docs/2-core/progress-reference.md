---
title: Progress indicator reference
description: Details and options for Progress indicator, to look up after reading the guide.
---

Read the [Progress indicator](/2-core/progress/) guide first.

## Measures

One square high. The bar is half a square high, a quarter of a square from the top, the filled part in the ink (`--ds-progress-color`) on the grey fill (`--ds-progress-track`); it grows with a transform, still for reduced motion. In squares, each square is one square wide and one pixel short; over, everything is `--ds-danger-color`. Each step's mark is one control (16px) in its own square, the name follows with 4px at its end, and the step rounds its width up to whole squares, the line to the next step filling at least one square of it; vertical steps stand one to a square, their bodies one square in. Each dot is a button one square wide and high; the dot itself is 4px, scaled with the surface, the current one half again as large, and only its size moves, not at all under reduced motion. The dot colours are `--ds-progress-dot-past`, `-current`, `-next`, `-future` and `-end`.

## React

React uses the element directly. A value puts the role and the values in the markup from the first render, on the server too. Steps arrive as a property, with what belongs under a step in its `step-N` slot; the words are written as given. Register `ds-progress` in the browser before hydration.

```tsx
import "@0001-labs/design-system-1/ds1/2-core/ds-progress";

<ds-progress label="Spent" value={spent} max={budget} format="money" currency="JPY" />
<ds-progress steps={[t("Apply"), t("Approval"), t("Connect payouts")]} current={2} vertical>
  <div slot="step-3"><StripeActions /></div>
</ds-progress>
<ds-progress dots={pages.length} active={page} />
```
