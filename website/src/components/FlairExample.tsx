/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./FlairExample.client.ts"], scoped: './FlairExample.scoped.css' });

type Props = { type?: string; text?: string; colors?: string; grid?: boolean; motion?: string; order?: string; seed?: string; seeds?: string; rule?: string; mark?: string; shape?: string; law?: string };

export default async function FlairExample(ctx: Ctx<any>) {
  ctx.use(files);
  const { text = 'Hello', grid, seeds, type, colors, motion, order, seed, rule, mark, shape, law } = ctx.props as Props;
  const piece = (seed?: string) => grid
    ? <ds-flair-grid type={type} rule={rule} mark={mark} shape={shape} law={law} seed={seed} colors={colors}></ds-flair-grid>
    : <ds-flair type={type} motion={motion} order={order} seed={seed} colors={colors}>{text}</ds-flair>;
  if (seeds) return ctx.scope(files.cid, <><div class="flair-gallery not-content" data-ds-not-prose data-feedback-no-rage>{seeds.split(',').map(each => each.trim()).filter(Boolean).map(each => <div>{piece(each)}<code>seed="{each}"</code></div>)}</div>{" "}</>);
  return ctx.scope(files.cid, <><div class="flair-example not-content" data-ds-not-prose data-feedback-no-rage>{" "}{piece(seed)}{" "}</div>{" "}</>);
}
