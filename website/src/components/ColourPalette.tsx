/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';


import { palette as readPalette, steps, toOklch } from '../../../ds1/1-root/coaFqi-colours/palette';

const files = assets(import.meta.url, { scripts: ["./ColourPalette.client.ts"], scoped: './ColourPalette.scoped.css' });

export default async function ColourPalette(ctx: Ctx<any>) {
  ctx.use(files);
  const colours = readPalette().map(c => ({ ...c, darkPastel: c.dim }));
  const palette = colours.filter(c => !c.ink);
  const inks = colours.filter(c => c.ink);
  const scales = colours.filter(c => c.scale);
  return ctx.scope(files.cid, <><div class="colours not-content" data-ds-not-prose>{" "}<div class="colours-bar"><ds-tabs class="mode-tabs" aria-label="Mode"><ds-button control="host" role="tab" id="tab-light" aria-controls="light" aria-selected="true" active>Light</ds-button><ds-button control="host" role="tab" id="tab-dark" aria-controls="dark" aria-selected="false" tabindex="-1">Dark</ds-button></ds-tabs></div>{" "}{[['light', 'Light'], ['dark', 'Dark']].map(([mode]) => (
        <div id={mode} class={`mode ${mode}`} role="tabpanel" aria-labelledby={`tab-${mode}`} hidden={mode === 'dark'}>{" "}<section>{" "}<h2>Palette</h2>{" "}<ul class="swatches">{palette.map(c => {
              const [main, soft] = mode === 'light' ? [c.hex, c.pastel] : [c.dark, c.darkPastel];
              return <li class="swatch"><b>{c.name}</b><span class="swatch-pair"><i style={`background:${main}`} data-tooltip={`${mode === 'light' ? c.name : `${c.name} dark`} ${main}`}></i><i style={`background:${soft}`} data-tooltip={`${mode === 'light' ? c.pastelName : `${c.name} dim`} ${soft}`}></i></span></li>;
            })}</ul>{" "}</section>{" "}<section>{" "}<h2>Inks</h2>{" "}<ul class="swatches inks">{inks.map(c => { const v = mode === 'light' ? c.hex : c.dark; return <li class="swatch"><b>{c.name}</b><span class="swatch-one"><i style={`background:${v}`} data-tooltip={`${c.name} ${v}`}></i></span></li>; })}</ul>{" "}</section>{" "}</div>
      ))}{" "}<section class="scales">{" "}<h2>Scales</h2>{" "}<div class="scale-grid" role="table" aria-label="Scales"><div class="scale-row" role="row"><span role="columnheader"></span>{steps.map(step => <span class="scale-step" role="columnheader">{step}</span>)}</div>{scales.map((c, index) => <div class="scale-row" role="row"><b role="rowheader">{c.name}</b>{steps.map(step => <i role="cell" style={`background:${c.scale![step]}`} data-core={step === c.core ? (toOklch(c.scale![step])[0] > 0.6 ? 'light' : 'dark') : undefined} data-shared-top={step === c.core && step === scales[index - 1]?.core ? true : undefined} aria-label={`${c.token}-${step} ${c.scale![step]}`} data-tooltip={`${c.token}-${step} ${c.scale![step]}`}></i>)}</div>)}</div>{" "}</section>{" "}<script set:html={"\n        // ds-tabs moves between the tabs with the arrow keys; each tab shows its own panel.\n        const tabs = [...document.querySelectorAll('.mode-tabs [role=tab]')];\n        const show = tab => tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.toggleAttribute('active', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });\n        tabs.forEach(tab => tab.addEventListener('click', () => show(tab)));\n      "} />{" "}</div>{" "}</>);
}
