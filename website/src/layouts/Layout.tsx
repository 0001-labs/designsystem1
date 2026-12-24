/** @jsxImportSource @0001-labs/docs-kit */
import { Fragment, type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import Frame from '@0001-labs/docs-kit/layout/Frame';
import LibraryWorkspace from '../components/LibraryWorkspace';

const files = assets(import.meta.url, { styles: ['./Layout.css'] });

export default function Layout(ctx: Ctx) {
  ctx.use(files);
  const path = ctx.url.pathname.replace(/\/$/, '');
  const tokens = <link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />;
  const base = path === '/libraries/design-system-1';
  if (base || path === '/libraries/playground') {
    return <>{tokens}<Frame id="docs-app" className={base ? 'docs-app--editor' : ''} hasSidebar>
      <Fragment slot="header"><ctx.Slot name="header" /></Fragment>
      <Fragment slot="sidebar">{base
        ? <ds-sidebar id="docs-navigation" label="Design system 1 components" expand-icon="chevron-down" collapse-icon="chevron-up" />
        : <ctx.Slot name="sidebar" />}</Fragment>
      <main id="_top" tabindex="-1" class="main-content main-content--app"><LibraryWorkspace mode={base ? 'base' : 'editor'} /></main>
    </Frame></>;
  }
  const wide = ['/2-core/icon/collection', '/components'].includes(path) || path.startsWith('/start-here/examples');
  return <>{tokens}<div id="docs-app" class:list={['docs-reader', { 'main-content--tools': wide }]}>
    <header>
      <ctx.Slot name="header" />
      {ctx.slots.has('sidebar') && <a class="compact-link" href="#docs-navigation">Sections</a>}
    </header>
    <ctx.Slot name="sidebar" />
    <ctx.Slot />
    {ctx.slots.has('sidebar') && <div class="docs-rail" data-side="navigation" role="separator" aria-orientation="vertical" aria-label="Resize navigation" tabindex="0" />}
    {ctx.locals.route.toc && <div class="docs-rail" data-side="contents" role="separator" aria-orientation="vertical" aria-label="Resize contents" tabindex="0" />}
  </div></>;
}
