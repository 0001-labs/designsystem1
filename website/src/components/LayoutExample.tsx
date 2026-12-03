/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { LAYOUT_EXAMPLES } from '../lib/layout-examples';
import { layersIn } from '../lib/component-layers';
import ExampleCode from './ExampleCode';
import ExampleViewToggle from './ExampleViewToggle';
import ExampleDevice from './ExampleDevice';
interface Props { layout: string; }

const files = assets(import.meta.url, { styles: ["./LayoutExample.css"], scripts: ["./LayoutExample.client.ts"] });

export default async function LayoutExample(ctx: Ctx<any>) {
  ctx.use(files);
  const { layout } = ctx.props;
  const sample = LAYOUT_EXAMPLES[layout];
  if (!sample) throw new Error(`Unknown layout example: ${layout}`);
  const inside = layersIn(sample.html);
  const code = sample.library ? `<link rel="stylesheet" href="${sample.library.href}">\n${sample.html}` : sample.html;
  return <><section class="layout-example not-content" data-ds-not-prose data-example-view data-layout-example={layout} aria-label={`${sample.name} layout`}>{" "}<div class="layout-toolbar">{" "}<ds-button split literal aria-label="Preview width" options="computer:Computer,phone:Phone" value="computer" data-preview-width></ds-button>{" "}<div class="layout-toolbar-end">{" "}<ds-button control="slotted" choice><button type="button" data-preview-layers aria-pressed="false">Show layers</button></ds-button>{" "}<a href={`/examples/layouts/${layout}/`} target="_blank" rel="noopener">Open full size</a>{" "}<ExampleViewToggle />{" "}</div>{" "}</div>{" "}<div data-example-preview>{" "}<div class="layout-stage">{" "}<ExampleDevice src={`/examples/layouts/${layout}/`} title={sample.name} height={sample.height} />{" "}</div>{" "}<p class="layout-readout" aria-live="polite" data-readout>Point at any part of the page to see what it is made of.</p>{" "}<div class="layout-inside">{" "}{inside.map(group => (
      <div data-layer={group.layer}>{" "}<p class="ds-row layer-name"><span class="layer-swatch" aria-hidden="true"></span>{group.name}</p>{" "}<ul aria-label={group.name}>{" "}{group.tags.map(item => <li><a class="ds-row ds-row--nav" href={item.href} aria-disabled={item.href ? undefined : 'true'} data-tag={item.tag}>{item.name}</a></li>)}{" "}</ul>{" "}</div>
    ))}{" "}</div>{" "}</div>{" "}<div data-example-source hidden><ExampleCode html={code} script={sample.script} /></div>{" "}</section>{" "}</>;
}
