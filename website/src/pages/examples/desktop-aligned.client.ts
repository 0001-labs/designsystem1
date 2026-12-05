      import '../../../../ds1/2-core/coXHKd-switch/ds-switch';
      import '../../../../ds1/2-core/cofMAO-stat/ds-stat';
      import '../../../../ds1/1-root/grid';
      import { startScaling } from '../../../../ds1/1-root/scaling';
      import type { Stat } from '../../../../ds1/2-core/cofMAO-stat/ds-stat';

      const SQUARE = 20;
      const root = document.documentElement;
      const page = document.getElementById('page')!;
      const stat = (id: string) => document.getElementById(id) as Stat;
      const switchOf = (id: string) => document.getElementById(id) as HTMLButtonElement;
      const px = (value: number) => `${Number(value.toFixed(2))}px`;
      const count = (value: number) => String(Number(value.toFixed(2)));

      let aligned = true;
      let stop = startScaling({ desktop: 'aligned' });

      function number(ruler: HTMLElement, squares: number, first: number) {
        const marks: HTMLElement[] = [];
        for (let square = 4; square <= squares; square += 4) {
          if (square < first) continue;
          const mark = document.createElement('span');
          mark.textContent = String(square);
          mark.style.setProperty('--at', String(square - first));
          marks.push(mark);
        }
        ruler.replaceChildren(...marks);
      }

      function read() {
        const style = getComputedStyle(root);
        const width = root.clientWidth;
        const height = root.clientHeight;
        const factor = Number(style.getPropertyValue('--ds-sf')) || 1;
        const unit = SQUARE * factor;
        const on = root.hasAttribute('data-desktop-aligned');
        const phone = root.hasAttribute('data-mobile');
        const columns = on ? Number(style.getPropertyValue('--ds-grid-columns')) : Math.floor(width / unit);
        const rows = on ? Number(style.getPropertyValue('--ds-grid-rows')) : Math.floor(height / unit);
        const overX = on ? 0 : width - columns * unit;
        const overY = on ? parseFloat(style.getPropertyValue('--ds-grid-bottom')) : height - rows * unit;
        page.style.setProperty('--columns', String(columns));
        page.style.setProperty('--rows', String(rows));
        page.style.setProperty('--over-x', `${overX}px`);
        page.style.setProperty('--over-y', `${overY}px`);
        number(document.getElementById('ruler-across')!, columns, 1);
        number(document.getElementById('ruler-down')!, rows - 1, 2);

        const change = (factor - 1) * 100;
        Object.assign(stat('window'), { figure: `${width} × ${height}`, caption: phone ? 'A phone or tablet' : 'Without a scroll bar' });
        Object.assign(stat('across'), { figure: count(width / unit), caption: on ? 'Whole, to the right edge' : overX ? `The last is cut at ${px(overX)}` : 'Whole by chance' });
        Object.assign(stat('square'), { figure: px(unit), caption: on ? 'Width over squares' : 'At a scale of 1' });
        Object.assign(stat('scale'), {
          figure: `${change > 0 ? '+' : change < 0 ? '−' : ''}${Number(Math.abs(change).toFixed(2))}%`,
          caption: !on ? (phone ? 'The width over 280' : 'A computer stays at 1') : change > 0 ? 'Scaled up' : change < 0 ? 'Scaled down' : 'Already whole',
        });
        Object.assign(stat('rows'), { figure: on ? String(rows) : count(height / unit), caption: on ? 'Whole rows from the top' : overY ? `The last is cut at ${px(overY)}` : 'Whole by chance' });
        Object.assign(stat('bottom'), { figure: px(overY), caption: 'Below the last whole row' });
      }
      const later = () => requestAnimationFrame(read);
      window.addEventListener('resize', later);

      switchOf('aligned').addEventListener('click', () => {
        aligned = !aligned;
        switchOf('aligned').setAttribute('aria-checked', String(aligned));
        stop();
        stop = startScaling(aligned ? { desktop: 'aligned' } : {});
        read();
      });

      switchOf('grid').addEventListener('click', () => window.dispatchEvent(new CustomEvent('design-system-toggle-grid')));
      window.addEventListener('design-system-grid-changed', event => {
        switchOf('grid').setAttribute('aria-checked', String((event as CustomEvent<{ visible: boolean }>).detail.visible));
      });
      if (root.hasAttribute('data-ds-grid-visible')) switchOf('grid').setAttribute('aria-checked', 'true');
      else window.dispatchEvent(new CustomEvent('design-system-toggle-grid'));

      read();
