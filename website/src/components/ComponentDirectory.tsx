/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import LargeDirectoryList from './LargeDirectoryList';
import { LAYERS } from '../lib/component-directory';

const files = assets(import.meta.url, { scoped: './ComponentDirectory.scoped.css' });

export default async function ComponentDirectory(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><div class="component-directory not-content" data-ds-not-prose role="group" aria-label="Every component, by layer">{" "}{LAYERS.map((layer) => (
    <section class="directory-layer" data-color={layer.color} aria-labelledby={`layer-${layer.number}`}>{" "}<div class="directory-layer-head">{" "}<h3 id={`layer-${layer.number}`}><span class="directory-swatch" aria-hidden="true"></span>{layer.name}</h3>{" "}<p>{layer.summary}</p>{" "}</div>{" "}<LargeDirectoryList entries={layer.entries} />{" "}</section>
  ))}{" "}</div>{" "}</>);
}
