      import '../../../../ds1/4-page/coRgty-app/ds-app';
      import '../../../../ds1/3-unit/coKJNV-sidebar/ds-sidebar';
      import '../../../../ds1/3-unit/coASTU-list/ds-list';
      import '../../../../ds1/3-unit/coBypy-row/ds-row';
      import '../../../../ds1/2-core/coRlsf-text/ds-text';
      import '../../../../ds1/2-core/coSzdm-button/ds-button';
      import type { Sidebar } from '../../../../ds1/3-unit/coKJNV-sidebar/ds-sidebar';

      const notebooks: Record<string, { name: string; started: string; notes: [string, string][] }> = {
        spring: { name: 'Spring survey', started: '12 April', notes: [['Heron by the north pond', 'Today'], ['Willows coming into leaf', 'Monday'], ['Frogspawn in the ditch', 'Sunday'], ['First swallows over the field', 'Saturday'], ['Wood anemones under the beeches', 'Friday']] },
        garden: { name: 'Garden birds', started: '3 January', notes: [['Two goldfinches on the teasel', 'Today'], ['A wren in the hedge', 'Tuesday'], ['Blackbird singing at dusk', 'Sunday']] },
        coast: { name: 'Coast walk', started: '28 March', notes: [['Oystercatchers at low tide', 'Wednesday'], ['Sea kale on the shingle', 'Wednesday']] },
      };
      const row = (words: string, end: string, muted = false) => `<ds-row fill><ds-text literal${muted ? ' tone="muted"' : ''}>${words}</ds-text>${end}</ds-row>`;
      const sidebar = document.getElementById('notebooks') as Sidebar;
      let open = 'spring';
      function render() {
        const notebook = notebooks[open]!;
        sidebar.items = Object.entries(notebooks).map(([id, { name }]) => ({ id, label: name, href: `#${id}`, current: id === open }));
        document.getElementById('crumb')!.textContent = notebook.name;
        document.getElementById('title')!.textContent = notebook.name;
        document.getElementById('notes')!.innerHTML = notebook.notes.map(([note, day]) => row(note, `<ds-text literal tone="muted">${day}</ds-text>`)).join('');
        document.getElementById('properties')!.innerHTML = row('Notes', `<ds-text literal>${notebook.notes.length}</ds-text>`, true) + row('Started', `<ds-text literal>${notebook.started}</ds-text>`, true);
      }
      sidebar.addEventListener('sidebar-activate', event => {
        event.preventDefault();
        open = (event as CustomEvent).detail.id;
        render();
      });
      render();
