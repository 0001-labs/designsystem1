  import { onSquares } from '../../../lib/aligned-study';

  const list = document.getElementById('list')!;
  const page = document.getElementById('page') as HTMLTextAreaElement;
  const title = document.getElementById('title')!;
  const date = document.getElementById('date')!;
  const count = document.getElementById('count')!;
  const said = document.getElementById('said')!;
  const search = document.getElementById('search') as HTMLInputElement;
  const torn = document.getElementById('torn') as unknown as SVGSVGElement;

  type Note = { text: string; time: string };
  const notes: Note[] = [...list.querySelectorAll<HTMLButtonElement>('button')].map((button, index) => ({
    text: index === 0 ? page.value : '',
    time: button.querySelector('time')!.textContent || '',
  }));
  const SOURCE = JSON.parse(document.getElementById('lea-notes')!.textContent || '[]') as string[];
  SOURCE.forEach((text, index) => (notes[index].text = text));
  let current = 0;

  const first = (text: string) => text.split('\n')[0].trim() || 'New Note';
  function render() {
    const query = search.value.trim().toLowerCase();
    list.innerHTML = '';
    notes.forEach((note, index) => {
      if (query && !note.text.toLowerCase().includes(query)) return;
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.index = String(index);
      if (index === current) button.setAttribute('aria-current', 'true');
      const name = document.createElement('span');
      name.textContent = first(note.text);
      const time = document.createElement('time');
      time.textContent = note.time;
      button.append(name, time);
      li.append(button);
      list.append(li);
    });
    count.textContent = `${notes.length} ${notes.length === 1 ? 'Note' : 'Notes'}`;
  }
  function open(index: number) {
    if (!notes.length) return;
    current = (index + notes.length) % notes.length;
    page.value = notes[current].text;
    title.textContent = first(notes[current].text);
    const t = notes[current].time;
    date.textContent = /^\d/.test(t) && t.includes(':') ? `Today ${t}` : t;
    render();
  }

  list.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-index]');
    if (button) open(Number(button.dataset.index));
  });
  page.addEventListener('input', () => {
    notes[current].text = page.value;
    notes[current].time = 'Just now';
    title.textContent = first(page.value);
    const row = list.querySelector(`button[data-index="${current}"]`);
    if (row) { row.querySelector('span')!.textContent = first(page.value); row.querySelector('time')!.textContent = 'Just now'; }
  });
  search.addEventListener('input', render);
  document.getElementById('prev')!.addEventListener('click', () => open(current - 1));
  document.getElementById('next')!.addEventListener('click', () => open(current + 1));
  document.getElementById('add')!.addEventListener('click', () => {
    notes.unshift({ text: '', time: 'Just now' });
    current = 0;
    open(0);
    date.textContent = 'Just now';
    page.focus();
  });
  document.getElementById('trash')!.addEventListener('click', () => {
    if (notes.length <= 1) { said.textContent = 'The last page stays on the pad.'; return; }
    const gone = first(notes[current].text);
    notes.splice(current, 1);
    open(Math.min(current, notes.length - 1));
    said.textContent = `Tore out “${gone}”.`;
  });
  document.getElementById('mail')!.addEventListener('click', () => {
    said.textContent = 'No post office in a study: the note stays here.';
  });

  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  onSquares(({ across, narrow }) => {
    const wide = narrow ? across - 2 : across - 24;
    torn.setAttribute('viewBox', `0 0 ${wide} 1`);
    const random = seeded(7);
    let edges = '';
    for (const [depth, fill] of [[0.85, '#efe39a'], [0.6, '#f6eca8'], [0.35, '#fdf6bf']] as const) {
      let d = `M 0 0 L ${wide} 0 `;
      for (let x = wide; x >= 0; x -= 0.25) d += `L ${x.toFixed(2)} ${(depth - random() * 0.22).toFixed(3)} `;
      edges += `<path d="${d}Z" fill="${fill}"/>`;
    }
    torn.innerHTML = `<rect width="${wide}" height="1" fill="#6b3f1f"/>${edges}`;
  });
