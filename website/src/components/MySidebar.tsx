/** @jsxImportSource @0001-labs/docs-kit */
import type { Child, Ctx, DocRoute } from '@0001-labs/docs-kit';

export default function MySidebar(ctx: Ctx) {
  const { sidebar } = ctx.locals.route as DocRoute;
  function links(entries: DocRoute['sidebar']): Child[] {
    return entries.map(entry => entry.type === 'link'
      ? <a href={entry.href} {...entry.attrs} aria-current={entry.isCurrent ? 'page' : undefined}>{entry.label}</a>
      : <details data-section={entry.label} open>
          <summary>{entry.label}</summary>
          {links(entry.entries)}
        </details>);
  }
  return <nav id="docs-navigation" aria-label="Documentation">
    <a class="compact-link" href="#_top">Back to page</a>
    {links(sidebar)}
    <a href="https://dash.designsystem1.com/" data-owner-link hidden>Dash</a>
  </nav>;
}
