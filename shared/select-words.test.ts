// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { URL as NodeURL } from 'node:url';
import { expect, test } from 'vite-plus/test';
import '../ds1/3-unit/ds-select';

const css = readFileSync(new NodeURL('../ds1/3-unit/styles/ds-select.css', import.meta.url), 'utf8');
const field = /(?:^|\n)::slotted\(select\) \{([^}]*)\}/.exec(css)?.[1] ?? '';

test('a select field gives its words the whole control height, its line drawn inside without taking room', () => {
  expect(field).toContain('border: 0 !important');
  expect(field).toContain('inset 0 0 0 1px var(--ds-border-color)');
  expect(field).toContain('line-height: var(--ds-control-height) !important');
});

test('a select keeps its arrow room on the side the arrow stands, in either direction', () => {
  const rules = [...css.matchAll(/::slotted\(select[^{]*\{([^}]*)\}/g)].map((rule) => rule[1]);
  expect(rules.join('\n')).not.toMatch(/padding(?:-left|-right)?:/);
  expect(field).toContain('padding-inline: calc(4px * var(--ds-sf) + 1px) calc(var(--ds-select-unit) + 1px) !important');
  expect(css).toMatch(/:host\(\[chip\]:not\(\[data-listbox\]\)\) ::slotted\(select\) \{[^}]*padding-inline: calc\(4px \* var\(--ds-sf\)\) var\(--ds-select-unit\) !important/);
  expect(css).toMatch(/\.arrow \{[^}]*inset-inline-end:/);
});

test('choosing a field option closes the list before input and change reach the form', async () => {
  const form = document.createElement('form');
  form.innerHTML = '<label>Format <ds-select><select name="format"><option>A5</option><option>A4</option></select></ds-select></label>';
  document.body.append(form);
  const select = form.querySelector('select')!;
  const host = form.querySelector('ds-select')!;
  try {
    await host.updateComplete;
    host.click();
    await host.updateComplete;
    const list = host.shadowRoot!.querySelector('ds-menu')!;
    await list.updateComplete;
    expect(list.open).toBe(true);
    const changes: [string, string, boolean, string | null][] = [];
    for (const type of ['input', 'change']) {
      form.addEventListener(type, () => changes.push([type, select.value, list.open, select.getAttribute('aria-expanded')]));
    }
    const choice = list.querySelectorAll<HTMLButtonElement>('[role=option]')[1]!;
    expect(choice.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true }))).toBe(false);
    expect(changes).toEqual([['input', 'A4', false, 'false'], ['change', 'A4', false, 'false']]);
    expect(document.activeElement).toBe(select);
    expect(new FormData(form).get('format')).toBe('A4');
  } finally {
    form.remove();
  }
});
