// @vitest-environment happy-dom
import { expect, it } from 'vite-plus/test';
import { applyScaling } from '../ds1/1-root/scaling';
import { startAppScale } from '../ds1/4-page/app-scale';

it('keeps the first desktop row at the top after a resize or alignment change', () => {
  const root = document.documentElement;
  window.innerWidth = 1447;
  window.innerHeight = 900;
  const top = () => root.style.getPropertyValue('--ds-grid-top');
  const bottom = () => root.style.getPropertyValue('--ds-grid-bottom');
  applyScaling({ desktop: 'aligned', leftover: 'top' });
  expect(parseFloat(top())).toBeCloseTo(15.72);
  applyScaling({ desktop: 'aligned' });
  expect(top()).toBe('');
  expect(parseFloat(bottom())).toBeCloseTo(15.72);
  window.innerWidth = 1440;
  applyScaling({ desktop: 'aligned' });
  expect(bottom()).toBe('0px');
  applyScaling({});
  expect(bottom()).toBe('');
});

it('toggles the grid on five G presses through the app frame entry', async () => {
  await import('../ds1/4-page/app-scale');
  document.dispatchEvent(new Event('DOMContentLoaded'));
  const root = document.documentElement;
  const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key }));
  for (let i = 0; i < 4; i++) press('g');
  expect(root.hasAttribute('data-ds-grid-visible')).toBe(false);
  press('g');
  expect(root.hasAttribute('data-ds-grid-visible')).toBe(true);
  for (let i = 0; i < 5; i++) press('g');
  expect(root.hasAttribute('data-ds-grid-visible')).toBe(false);
});

it('keeps the app frame’s chosen anchor across startup and resize', () => {
  const root = document.documentElement;
  window.innerWidth = 1447;
  window.innerHeight = 900;
  const bottom = startAppScale({ anchor: 'bottom' });
  expect(parseFloat(root.style.getPropertyValue('--ds-grid-top'))).toBeCloseTo(15.72);
  expect(startAppScale()).toBe(bottom);
  const top = startAppScale({ anchor: 'top' });
  bottom();
  window.dispatchEvent(new Event('resize'));
  expect(root.style.getPropertyValue('--ds-grid-top')).toBe('');
  expect(parseFloat(root.style.getPropertyValue('--ds-grid-bottom'))).toBeCloseTo(15.72);
  top();
  applyScaling({});
});
