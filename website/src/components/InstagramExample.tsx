/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./InstagramExample.client.ts"], scoped: './InstagramExample.scoped.css' });

export default async function InstagramExample(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><div class="instagram-example not-content" data-ds-not-prose>{" "}<ds-device-bezel static edge-to-edge appearance="dark" network="wifi" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" role="img" aria-label="Instagram Reels presentation inside an iPhone">{" "}<ds-app-chrome kind="instagram" username="studio" caption="A moment in motion." likes="20.7K" comments="9" reposts="808" shares="10.9K" progress="0.6">{" "}<div class="reel-art"><span>Make<br />a move.</span></div>{" "}</ds-app-chrome>{" "}</ds-device-bezel>{" "}</div>{" "}</>);
}
