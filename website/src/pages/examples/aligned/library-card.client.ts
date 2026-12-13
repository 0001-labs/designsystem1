  import { reducedMotion } from '../../../lib/aligned-study';

  const form = document.getElementById('borrow') as HTMLFormElement;
  const input = document.getElementById('lc-name') as HTMLInputElement;
  const rows = document.getElementById('rows')!;
  const boxes = document.getElementById('boxes')!;
  const status = document.getElementById('status')!;
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const ROOM = 2;
  let used = 0;

  const due = new Date();
  due.setDate(due.getDate() + 21);
  const stampText = `${MONTHS[due.getMonth()]} ${String(due.getDate()).padStart(2, '0')} ${due.getFullYear()}`;

  function stamp(text: string, tilt: number) {
    const el = document.createElement('span');
    el.className = 'lc-stamp' + (reducedMotion() ? '' : ' lc-thunk');
    el.style.setProperty('--tilt', `${tilt}deg`);
    el.style.setProperty('--ink', '0.95');
    el.textContent = text;
    return el;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = input.value.trim();
    if (!name) { status.textContent = 'Sign your name first; the desk cannot stamp a blank line.'; input.focus(); return; }
    if (used >= ROOM) { status.textContent = 'The card is full. Ask at the desk for a fresh card; they keep this one.'; return; }
    used++;
    const li = document.createElement('li');
    const who = document.createElement('span');
    who.className = 'lc-who lc-fresh';
    who.style.fontFamily = "'Inter Arrows', 'Bradley Hand', 'Noteworthy', cursive";
    who.textContent = name;
    li.append(stamp(stampText, used === 1 ? -1 : 1.5), who);
    rows.append(li);
    boxes.append(stamp(stampText, -3));
    status.textContent = `Stamped. Due back ${stampText.toLowerCase().replace(/^\w/, c => c.toUpperCase())}, ${name}.`;
    input.value = '';
  });
