/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ["./ExamplesDeviceSwitch.css"], scripts: ["./ExamplesDeviceSwitch.client.ts"] });

export default async function ExamplesDeviceSwitch(ctx: Ctx<any>) {
  ctx.use(files);
  return <><div class="examples-device-switch not-content" data-ds-not-prose>{" "}<ds-button split literal aria-label="Example device" options="computer:Computer,mobile:Mobile,tablet:Tablet" value="computer" data-examples-device></ds-button>{" "}</div>{" "}</>;
}
