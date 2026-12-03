/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, Fragment } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import PaperMaterial from './PaperMaterial';
interface Props {
  width: number;
  height: number;
  focus: [number, number];
  zoom?: number;
  label: string;
}

const files = assets(import.meta.url, { scripts: ["./Loupe.client.ts"], scoped: './Loupe.scoped.css' });

export default async function Loupe(ctx: Ctx<any>) {
  ctx.use(files);
  const { width, height, focus, zoom = 8, label } = ctx.props;
  const picture = await ctx.slots.render('default');
  return ctx.scope(files.cid, <><figure
  class="loupe not-content"
  data-ds-not-prose
  data-loupe
  data-focus={focus.join(' ')}
  style={`--w: ${width}; --h: ${height}; --z: ${zoom}; --fx: ${focus[0]}; --fy: ${focus[1]};`}
>{" "}<div class="loupe-plate">{" "}<div class="loupe-scene" data-loupe-scene role="group" aria-label={label}>{" "}<Fragment set:html={picture} />{" "}<span class="loupe-ring" aria-hidden="true"></span>{" "}</div>{" "}<PaperMaterial />{" "}<div class="loupe-lens" aria-hidden="true">{" "}<div class="loupe-scene loupe-scene--zoomed" data-loupe-zoomed inert set:html={picture} />{" "}<span class="loupe-glass"></span>{" "}<PaperMaterial />{" "}<span class="loupe-reading">{zoom} ×</span>{" "}</div>{" "}</div>{" "}{ctx.slots.has('caption') && <figcaption><ctx.Slot name="caption" /></figcaption>}{" "}</figure>{" "}</>);
}
