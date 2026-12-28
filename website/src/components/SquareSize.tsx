/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { square, squareSizes } from '../../../ds1/1-root/square';
import catalogue from '../../../shared/component-codes.json';

const files = assets(import.meta.url, { scripts: ["./SquareSize.client.ts"], scoped: './SquareSize.scoped.css' });
const id1 = catalogue.find(entry => entry.id === 'component:square-size')!.id1;
const options = squareSizes.map(size => `${size}:${size}`).join(',');

export default async function SquareSize(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <div class="not-content"><ds-button split literal aria-label="Square size in pixels" options={options} value={String(square)} data-square-size data-id1={`DS ${id1}`}></ds-button></div>);
}
