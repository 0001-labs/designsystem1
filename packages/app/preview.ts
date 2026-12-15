import '../../ds1/1-root/scaling';
import '../../ds1/1-root/prose.css';
import '../docs-kit/layout/docs-appearance.css';
import '../../website/src/styles/example-code.css';
import '../docs-kit/layout/code.client';
import type { SpacingHandle } from '../../ds1/extensions/applike/2-core/ds-spacing-handle';

const root = document.documentElement;
if (root.dataset.component === 'spacing-handle') {
  void import('../../ds1/extensions/applike/2-core/ds-spacing-handle').then(() => {
    const handle = document.querySelector<SpacingHandle>('ds-spacing-handle')!;
    const update = (value: number) => { handle.options = { ...handle.options, value }; };
    handle.options = { value: 20, min: 0, max: 100, step: 10, onPreview: update, onCommit: update };
  });
} else if (root.dataset.component === 'loading-indicator') {
  void import('../../ds1/extensions/applike/2-core/ds-loading');
}

window.addEventListener('message', event => {
  if (window === parent || event.origin !== location.origin || event.source !== parent || !['ds1:docs-theme', 'ds1-example-theme'].includes(event.data?.type)) return;
  const scale = Number(event.data.scale);
  if (Number.isFinite(scale) && scale > 0 && scale <= 4) root.style.setProperty('--ds-sf', String(scale));
  const dark = event.data.theme === 'dark';
  root.classList.toggle('dark-theme', dark);
  root.classList.toggle('light-theme', !dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  root.style.setProperty('--lightningcss-light', dark ? ' ' : 'initial');
  root.style.setProperty('--lightningcss-dark', dark ? 'initial' : ' ');
});
