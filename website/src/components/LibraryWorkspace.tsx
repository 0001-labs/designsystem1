/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
interface Props {
  mode: 'editor' | 'base';
}

const files = assets(import.meta.url, { scripts: ["./LibraryWorkspace.client.ts"], scoped: './LibraryWorkspace.scoped.css' });

export default async function LibraryWorkspace(ctx: Ctx<any>) {
  ctx.use(files);
  const { mode } = ctx.props as Props;
  const title = mode === 'base' ? 'Design system 1' : 'Design system 1 editor';
  return ctx.scope(files.cid, <><section class="library-workspace" aria-label={title}>{" "}<iframe id="library-app" data-mode={mode} data-src={`${mode === 'base' ? '/app/base' : '/app/playground'}?embed=docs`} title={title}></iframe>{" "}</section>{" "}</>);
}
