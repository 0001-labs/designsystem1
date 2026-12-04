/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { ALL_LAYERS } from '../../../shared/component-directory';

const files = assets(import.meta.url, { scoped: './Heading.scoped.css' });

export default async function Heading(ctx: Ctx<any>) {
  ctx.use(files);
  const { entry } = ctx.locals.route;
  const { title } = entry.data;
  const layerColours: Record<string, string> = { yellow: '#eaff00', 'light-green': '#99ff73', 'light-blue': '#ccccff', pink: '#f5aad1' };
  const layerPage = entry.id || "1-root/overview";
  const layer = ALL_LAYERS.find(layer => layerPage === `${layer.number}-${layer.name.toLowerCase()}/overview`);
  return ctx.scope(files.cid, <><h1 id="_top" class="ds-text ds-text--display" class:list={{ 'layer-title': layer }}>{layer && <span class="layer-swatch" aria-hidden="true" style={`background:${layerColours[layer.color]}`}></span>}<ds-text size="display" literal strong wrap>{title}</ds-text></h1>{" "}</>);
}
