      import '../../../ds1/1-root/grid';
      import { startStudy } from '../lib/aligned-study';

      const root = document.documentElement;
      const embedded = window.self !== window.top;
      root.toggleAttribute('data-embedded', embedded);
      startStudy();

      const chip = document.querySelector<HTMLElement>('.study-chip');
      const gridButton = chip?.querySelector<HTMLButtonElement>('.grid-toggle');
      let gridVisible = false;
      gridButton?.addEventListener('click', () => window.dispatchEvent(new CustomEvent('design-system-toggle-grid')));
      window.addEventListener('design-system-grid-changed', event => {
        gridVisible = (event as CustomEvent<{ visible: boolean }>).detail.visible;
        gridButton?.setAttribute('aria-pressed', String(gridVisible));
      });

      if (chip && !embedded) {
        window.addEventListener('keydown', event => {
          if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
          const target = event.target as HTMLElement;
          if (target.closest?.('input, textarea, select, [contenteditable="true"], [data-own-keys]')) return;
          const link = chip.querySelector<HTMLAnchorElement>(`[data-key="${event.key}"]`);
          if (link) { window.location.href = link.href; return; }
          if (event.key === 'i' || event.key === 'I' || (event.key === 'Escape' && !gridVisible)) window.location.href = chip.querySelector<HTMLAnchorElement>('.count')!.href;
        });
      }
