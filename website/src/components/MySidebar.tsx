/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./MySidebar.client.ts"], scoped: './MySidebar.scoped.css' });

export default async function MySidebar(ctx: Ctx<any>) {
  ctx.use(files);
  const { sidebar } = ctx.locals.route;
  return ctx.scope(files.cid, <><div class="docs-sidebar-shell">{" "}<ds-sidebar id="docs-navigation" label="Documentation" expand-icon="chevron-down" collapse-icon="chevron-up" data-groups={JSON.stringify(sidebar)}>{" "}</ds-sidebar>{" "}</div>{" "}</>);
}
