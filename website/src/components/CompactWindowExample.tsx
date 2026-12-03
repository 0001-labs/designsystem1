/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./CompactWindowExample.client.ts"], scoped: './CompactWindowExample.scoped.css' });

export default async function CompactWindowExample(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><section class="compact-window-example not-content" data-ds-not-prose aria-label="Compact Mac window with a shop design">{" "}<ds-window kind="macos-compact" label="Room shop" href="/examples/layouts/shop/">{" "}<iframe src="/examples/layouts/shop/" title="Shop design in a compact Mac window" loading="lazy"></iframe>{" "}</ds-window>{" "}</section>{" "}</>);
}
