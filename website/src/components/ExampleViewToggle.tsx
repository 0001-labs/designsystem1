/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ["./ExampleViewToggle.css"], scripts: ["./ExampleViewToggle.client.ts"] });

export default async function ExampleViewToggle(ctx: Ctx<any>) {
  ctx.use(files);
  return <><div class="example-view-toggle" role="group" aria-label="Example view">{" "}<ds-button control="slotted" choice active><button type="button" data-example-view-choice="example" aria-pressed="true">Example</button></ds-button>{" "}<ds-button control="slotted" choice><button type="button" data-example-view-choice="code" aria-pressed="false">Code</button></ds-button>{" "}</div>{" "}</>;
}
