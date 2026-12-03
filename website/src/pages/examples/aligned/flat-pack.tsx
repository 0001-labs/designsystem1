/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./flat-pack.css"], scripts: ["./flat-pack.client.ts"] });

export default async function FlatPack(ctx: Ctx<any>) {
  ctx.use(files);
  const panels = [
    { id: 'parts', step: '', label: 'Parts: two sides, two boards, eight dowels, four bolts, one hex key' },
    { id: 'people', step: '', label: 'Two people are needed to lift it' },
    { id: 's1', step: '1', label: 'Press four dowels into each side' },
    { id: 'hammer', step: '', label: 'Do not hammer the dowels; press them by hand' },
    { id: 's2', step: '2', label: 'Fit both boards onto one side' },
    { id: 's3', step: '3', label: 'Fit the second side' },
    { id: 's4', step: '4', label: 'Tighten the four bolts with the hex key' },
    { id: 's5', step: '5', label: 'The shelf, finished' },
  ];
  return <><AlignedStudy slug="flat-pack" theme="light">{" "}<main class="stage pack" aria-label="Assembly instructions for shelf 40712, in pictures">{" "}<p class="model" aria-label="Model 40712">40712</p>{" "}{panels.map((panel, index) => (
      <figure class="panel" style={`--i: ${index}`} aria-label={panel.label}>{" "}{panel.step && <span class="step">{panel.step}</span>}{" "}<svg id={panel.id} aria-hidden="true"></svg>{" "}</figure>
    ))}{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
