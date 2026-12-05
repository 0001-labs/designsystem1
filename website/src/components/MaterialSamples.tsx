/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ["../../../ds1/1-root/coGimg-material/material.css"], scoped: './MaterialSamples.scoped.css' });

export default async function MaterialSamples(ctx: Ctx<any>) {
  ctx.use(files);
  const materials = [
    ['solid', 'Solid', 'A quiet, opaque surface.'],
    ['paper', 'Paper', 'Fine grain with a warm ground.'],
    ['glass', 'Glass', 'A little of what lies beneath.'],
    ['wash', 'Wash', 'Colour settling into the surface.'],
  ];
  return ctx.scope(files.cid, <><div class="materials not-content" data-ds-not-prose aria-label="Four material samples">{" "}{materials.map(([id, name, description]) => (
    <figure>{" "}<div class="backdrop">{" "}<div class="surface" data-ds-material={id} aria-hidden="true"></div>{" "}</div>{" "}<figcaption>{" "}<ds-text literal size="display">{name}</ds-text>{" "}<ds-text literal wrap>{description}</ds-text>{" "}<code>{id}</code>{" "}</figcaption>{" "}</figure>
  ))}{" "}</div>{" "}</>);
}
