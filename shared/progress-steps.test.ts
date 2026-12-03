import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { connectorWidth } from '../ds1/1-root/constraints/progress-steps';

describe('progress.whole-steps', () => {
  it('the line between steps counts in the width of its step', () => {
    const css = readFileSync(join(import.meta.dirname, '..', 'ds1', '1-root', 'progress.css'), 'utf8');
    expect(connectorWidth(css)).toEqual({ basis: 'auto', width: 'var(--ds-unit)' });
  });

  it('tells a sized line from a basis alone', () => {
    const rule = (body: string) => `.ds-progress__step:not(:last-child)::after { ${body} }`;
    expect(connectorWidth(rule('content: ""; flex: 1 0 var(--ds-unit);'))).toEqual({ basis: 'var(--ds-unit)', width: '' });
    expect(connectorWidth(rule('flex: 1 0 auto; width: var(--ds-unit);'))).toEqual({ basis: 'auto', width: 'var(--ds-unit)' });
  });
});
