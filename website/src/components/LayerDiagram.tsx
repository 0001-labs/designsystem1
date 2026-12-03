/** @jsxImportSource @0001-labs/docs-kit */
import { Fragment, type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { LAYERS } from '../lib/component-directory';
import { renderLayerDiagram } from './layer-diagram';

const files = assets(import.meta.url, { styles: ['./layer-diagram.css'] });

export default function LayerDiagram(ctx: Ctx) {
  ctx.use(files);
  const layers = LAYERS.map(layer => ({ ...layer, href: `/${layer.number}-${layer.name.toLowerCase()}/overview/` }));
  return <Fragment set:html={renderLayerDiagram(layers, 'The four layers of Design system 1, each built from the one before')} />;
}
