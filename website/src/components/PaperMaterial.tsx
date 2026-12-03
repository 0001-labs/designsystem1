/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scoped: './PaperMaterial.scoped.css' });

export default async function PaperMaterial(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><span class="paper-material" aria-hidden="true">{" "}<span class="paper-material-layer paper-material-fibre"></span>{" "}<span class="paper-material-layer paper-material-grain"></span>{" "}<span class="paper-material-layer paper-material-ink"></span>{" "}<span class="paper-material-layer paper-material-light"></span>{" "}</span>{" "}</>);
}
