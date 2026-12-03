      import { onChoice } from '../lib/example-controls';
      const root = document.querySelector<HTMLElement>('.component-catalog')!;
      try { const saved = localStorage.getItem('ds1-directory-view'); if (saved === 'tags' || saved === 'names') root.dataset.view = saved; } catch {}
      const choice = root.querySelector<HTMLElement & { value: string }>('[data-view-choice]')!;
      choice.setAttribute('value', root.dataset.view ?? 'examples');
      onChoice(choice, view => {
        root.dataset.view = view;
        try { localStorage.setItem('ds1-directory-view', view); } catch {}
      });
      const search = document.querySelector<HTMLElement & { value: string }>('#component-search')!;
      const entries = Array.from(document.querySelectorAll<HTMLElement>('[data-component-search]'));
      const filter = () => {
        const query = (search.value ?? '').trim().toLowerCase();
        entries.forEach(entry => { entry.hidden = !entry.dataset.componentSearch!.includes(query); });
        document.querySelectorAll<HTMLElement>('.gallery-layer').forEach(layer => { layer.hidden = !layer.querySelector('[data-component-search]:not([hidden])'); });
        const count = entries.filter(entry => !entry.hidden).length;
        document.querySelector('#component-count')!.textContent = `${count} components and composition guides`;
        (document.querySelector('#component-empty') as HTMLElement).hidden = count !== 0;
      };
      search.addEventListener('input', filter);
      filter();
