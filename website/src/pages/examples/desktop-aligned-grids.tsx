/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, raw } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ["../../../../ds1/1-root/cocNMJ-styling/one.css","./desktop-aligned-grids.css"], scripts: ["./desktop-aligned-grids.client.ts"] });

export default async function DesktopAlignedGrids(ctx: Ctx<any>) {
  ctx.use(files);
  return <>{raw('<!DOCTYPE html>')}{" "}<html lang="en" class="light-theme">{" "}<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>Field grids — example</title>{" "}<meta name="description" content="Picture layouts on field grids of whole squares, drawn under Desktop aligned so the grid ends on the window's edges." />{" "}</head>{" "}<body>{" "}<link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />{" "}<header class="bar" id="bar">{" "}<ds-tabs text wrap aria-label="Grid" id="plates"></ds-tabs>{" "}<div class="end">{" "}<span class="size" id="size"></span>{" "}<label>Fields <ds-switch><button type="button" role="switch" id="fields" aria-checked="false" aria-label="Fields"></button></ds-switch></label>{" "}<label>Grid <ds-switch><button type="button" role="switch" id="grid" aria-checked="false" aria-label="Grid"></button></ds-switch></label>{" "}</div>{" "}</header>{" "}<main id="page" aria-live="polite"></main>{" "}</body>{" "}</html>{" "}</>;
}
