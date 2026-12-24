/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
interface Props { product?: string; file?: string; download?: string; }

const files = assets(import.meta.url, { scoped: './PhoneVideoExample.scoped.css' });

export default async function PhoneVideoExample(ctx: Ctx<any>) {
  ctx.use(files);
  const { product = 'Money', file = 'phone-video', download = 'VisKit-phone-example.mp4' } = ctx.props;
  const base = `/examples/visual-kit/${file}`;
  return ctx.scope(files.cid, <><figure class="phone-video not-content" data-ds-not-prose data-product={product}>{" "}<video controls playsinline preload="metadata" poster={`${base}.webp`} width="1080" height="1920" aria-label={`${product} sample screen playing inside its original iPhone frame`}>{" "}<source src={`${base}.mp4`} type="video/mp4" />{" "}<a href={`${base}.mp4`}>Download the phone video</a>{" "}</video>{" "}<figcaption>{product}’s sample screen inside the original iPhone frame. Eight seconds, with the status and Safari bars included.</figcaption>{" "}<p><a href={`${base}.mp4`} download={download}>Download MP4</a></p>{" "}</figure>{" "}</>);
}
