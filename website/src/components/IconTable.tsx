/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { scopedSvg } from '../lib/icons/svgView';
import icons from '../lib/icons/interface-catalog.json';

const files = assets(import.meta.url, { scripts: ["./IconTable.client.ts"], scoped: './IconTable.scoped.css' });

export default async function IconTable(ctx: Ctx<any>) {
  ctx.use(files);
  const dark = (value: string) => {
    const hex = value.toLowerCase() === 'black' ? '000000' : value.replace('#', '');
    const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex;
    if (!/^[0-9a-f]{6}$/i.test(full)) return false;
    const [r, g, b] = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
    return Math.max(r, g, b) - Math.min(r, g, b) < 24 && Math.max(r, g, b) < 100;
  };
  const themed = (svg: string) => svg
    .replace(/<rect width="16" height="16" fill="(?:white|#fff|#ffffff)"[^>]*\/?>/gi, '')
    .replace(/\b(fill|stroke|stop-color)="([^"]+)"/g, (all, attribute, value) => dark(value) ? `${attribute}="currentColor"` : all);
  return ctx.scope(files.cid, <><div class="icon-table not-content" data-ds-not-prose>{" "}<p class="icon-count">{icons.length} icons · 16 × 16 · click one to download its SVG</p>{" "}<ul class="icons">{icons.map(icon => (
    <li><a href={icon.url} download={`${icon.key}.svg`} data-tooltip={`${icon.key}.svg`}>{" "}<span class="icon-tile" set:html={scopedSvg(themed(icon.svg), 'table-' + icon.key)} />{" "}<span class="icon-name">{icon.name}</span>{" "}</a></li>
  ))}</ul>{" "}</div>{" "}</>);
}
