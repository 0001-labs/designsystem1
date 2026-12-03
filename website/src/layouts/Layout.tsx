/** @jsxImportSource @0001-labs/docs-kit */
import { Fragment, type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import Frame from '@0001-labs/docs-kit/layout/Frame';
import MyHeader from '../components/MyHeader';
import MySidebar from '../components/MySidebar';
import LibraryWorkspace from '../components/LibraryWorkspace';

const files = assets(import.meta.url, { styles: ["./Layout.css"] });

export default async function Layout(ctx: Ctx<any>) {
  ctx.use(files);
  const pathname = ctx.url.pathname.replace(/\/$/, '');
  const isTool = ['/2-core/icon/collection', '/components'].includes(pathname);
  const isExamples = pathname === '/start-here/examples' || pathname.startsWith('/start-here/examples/');
  const libraryMode = pathname === '/libraries/playground' ? 'editor' : pathname === '/libraries/design-system-1' ? 'base' : null;
  return <>{" "}<link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />{" "}<Frame id="docs-app" className={libraryMode === 'base' ? 'docs-app--editor' : ''} hasSidebar><Fragment slot="header"><MyHeader /></Fragment><Fragment slot="sidebar"><MySidebar /></Fragment><main aria-label="Documentation content" class:list={['main-content', { 'main-content--app': libraryMode, 'main-content--tools': isTool || isExamples }]}>{" "}{libraryMode ? <LibraryWorkspace mode={libraryMode} /> : <ctx.Slot />}{" "}</main>{" "}</Frame>{" "}</>;
}
