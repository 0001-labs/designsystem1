export const templateStyle = `<style>
ds-page { display:block; container-type:inline-size; }
ds-page:not(:defined) { padding:var(--ds-unit); }
.t { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(6 * var(--ds-unit)); min-width:0; }
.t-section { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(2 * var(--ds-unit)); align-content:start; min-width:0; }
.t-stack { display:grid; grid-template-columns:minmax(0,1fr); gap:var(--ds-unit); align-content:start; min-width:0; }
.t-tight { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(var(--ds-unit) / 2); align-content:start; min-width:0; }
.t-row { display:flex; flex-wrap:wrap; align-items:flex-end; gap:calc(var(--ds-unit) / 2); min-width:0; }
.t-between { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:var(--ds-unit); min-width:0; }
.t-split { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(16 * var(--ds-unit))),1fr)); gap:calc(2 * var(--ds-unit)); align-items:start; min-width:0; }
.t-columns { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(12 * var(--ds-unit))),1fr)); gap:calc(2 * var(--ds-unit)); align-items:start; min-width:0; }
.t-title { --ds-display-text-size:60px; line-height:calc(3 * var(--ds-unit)); }
.t-heading { --ds-display-text-size:30px; }
.t-lead { --ds-text-size:20px; max-width:calc(29 * var(--ds-unit)); line-height:calc(1.5 * var(--ds-unit)); }
.t-copy { max-width:calc(29 * var(--ds-unit)); }
.t-status { display:block; min-height:var(--ds-unit); }
.t-edge { margin-inline:calc(-1 * var(--ds-unit)); --ds-footer-line:transparent; }
.t-foot { margin-top:calc(3 * var(--ds-unit)); }
.t [hidden] { display:none!important; }
@container (width < 40lh) {
 .t { gap:calc(4 * var(--ds-unit)); }
 .t-foot { margin-top:var(--ds-unit); }
 .t-status { min-height:calc(2 * var(--ds-unit)); }
 .t-title { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
}
@container (width < 30lh) { .t-split, .t-columns { grid-template-columns:minmax(0,1fr); } }
</style>`;

export const text = (words: string, attrs = '') => `<ds-text literal ${attrs}>${words}</ds-text>`;
export const title = (words: string, attrs = '', classes = '') => text(words, `size="display" class="t-title${classes && ` ${classes}`}" wrap role="heading" aria-level="1" ${attrs}`);
export const heading = (words: string, level = 2) => text(words, `size="display" class="t-heading" wrap role="heading" aria-level="${level}"`);
export const lead = (words: string) => text(words, 'class="t-lead" wrap');
export const copy = (words: string) => text(words, 'class="t-copy" wrap');
export const icon = (type: string) => `<ds-icon type="${type}" aria-hidden="true"></ds-icon>`;
export const pictureStyle = (ratio: string, position = 'center', fit = 'cover') => `display:block;width:100%;aspect-ratio:${ratio};object-fit:${fit};object-position:${position};border-radius:var(--ds-radius);background:var(--ds-fill)`;
export const photo = (file: string, alt: string, ratio = '4 / 3', attrs = '', position = 'center') => `<img src="/examples/images/${file}" alt="${alt}" style="${pictureStyle(ratio, position)}" ${attrs || 'loading="lazy"'}>`;
export const status = (id: string) => `<ds-text id="${id}" class="t-status" literal role="status" wrap></ds-text>`;
export const choices = (label: string, attr: string, values: string[]) => `<ds-tabs wrap role="group" aria-label="${label}">${values.map((value, index) => `<ds-button control="host" data-${attr}="${value.toLowerCase()}" aria-pressed="${index === 0}"${index === 0 ? ' active' : ''}>${value}</ds-button>`).join('')}</ds-tabs>`;
export const choose = `function choose(selector, button){document.querySelectorAll(selector).forEach(item=>{item.toggleAttribute('active',item===button);item.setAttribute('aria-pressed',String(item===button));});}`;
