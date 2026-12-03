/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./DeviceBezelExample.client.ts"], scoped: './DeviceBezelExample.scoped.css' });

export default async function DeviceBezelExample(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><section class="bezel-example not-content" data-ds-not-prose aria-label="Shop design inside an iPhone bezel">{" "}<label>Network<ds-select><select aria-label="Network" class="network-select"><option value="wifi">Wi-Fi</option><option value="5G">5G</option><option value="4G">4G</option><option value="LTE">LTE</option></select></ds-select></label>{" "}<div class="bezel-stage">{" "}<ds-device-bezel device="iphone-17-pro-max-deep-blue" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" network="wifi" time="00:01" browser="safari" address="shop.example">{" "}<iframe src="/examples/layouts/shop/" title="Shop example design" loading="lazy"></iframe>{" "}</ds-device-bezel>{" "}</div>{" "}<p class="bezel-status" role="status" hidden>The device artwork could not be loaded. Reload this page to try again.</p>{" "}</section>{" "}</>);
}
