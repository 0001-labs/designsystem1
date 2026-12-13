/** @jsxImportSource @0001-labs/docs-kit */
import type { Child, Ctx, DocRoute } from '@0001-labs/docs-kit';

type Items = NonNullable<DocRoute['toc']>['items'];

function links(items: Items, depth = 0): Child[] {
  return items.flatMap(item => [
    <a href={`#${encodeURIComponent(item.slug)}`} data-depth={depth}>{item.text}</a>,
    ...links(item.children, depth + 1),
  ]);
}

export default function TwoColumnContent(ctx: Ctx) {
  const { toc } = ctx.locals.route as DocRoute;
  return <>
    <div class="main-pane"><ctx.Slot /></div>
    {toc && <nav class="docs-toc" aria-label="On this page">{links(toc.items)}</nav>}
  </>;
}
