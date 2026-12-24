/** @jsxImportSource @0001-labs/docs-kit */
import type { Child, Ctx, DocRoute } from '@0001-labs/docs-kit';

export default function MySidebar(ctx: Ctx) {
  const { sidebar } = ctx.locals.route as DocRoute;
  const holds = (entries: DocRoute['sidebar']): boolean => entries.some(entry => entry.type === 'link' ? entry.isCurrent : holds(entry.entries));
  function links(entries: DocRoute['sidebar']): Child[] {
    return entries.map(entry => entry.type === 'link'
      ? <a href={entry.href} {...entry.attrs} aria-current={entry.isCurrent ? 'page' : undefined}>{entry.label}</a>
      : <details data-section={entry.label} open={holds(entry.entries)}>
          <summary><span>{entry.label}</span><svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M4.25 6.25L8 10L11.75 6.25" stroke="currentColor" /></svg></summary>
          {links(entry.entries)}
        </details>);
  }
  return <nav id="docs-navigation" aria-label="Documentation">
    <a class="compact-link" href="#_top">Back to page</a>
    {links(sidebar)}
    <a href="https://dash.designsystem1.com/" data-owner-link hidden>Dash</a>
  </nav>;
}
