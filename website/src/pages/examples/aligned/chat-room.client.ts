  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  type Line = [time: string, kind: 'msg' | 'act' | 'join' | 'quit' | 'nick' | 'info', nick: string, text: string];
  const LOG: Line[] = [
    ['04:58', 'info', '', 'Now talking in #thepond'],
    ['04:58', 'info', '', "Topic is 'dawn chorus at 05:30 | no fishing, this means you pike | lily pad rota in /notice | be kind to the newts'"],
    ['04:58', 'info', '', 'Set by heron on Tue Apr 14 04:12:09'],
    ['05:01', 'msg', 'mallard', 'morning all'],
    ['05:01', 'msg', 'mallard', 'anyone else up or is it just me and the mist'],
    ['05:02', 'msg', 'newt', "here. barely. it's 6 degrees"],
    ['05:02', 'msg', 'frogspawn', 'hi!!!!'],
    ['05:02', 'msg', 'frogspawn', 'hi'],
    ['05:02', 'msg', 'frogspawn', 'hello'],
    ['05:03', 'msg', 'mallard', 'frogspawn one hi is plenty'],
    ['05:03', 'msg', 'frogspawn', 'sorry there are four thousand of us typing'],
    ['05:04', 'act', 'heron', 'stands very still'],
    ['05:05', 'join', 'dragonfly', '(~dfly@reeds.north) has joined #thepond'],
    ['05:05', 'msg', 'dragonfly', 'brb'],
    ['05:05', 'quit', 'dragonfly', 'has quit (Quit: zoom)'],
    ['05:06', 'msg', 'PondServ', 'Duckweed cover today: 41%. Water: 9°C. Pike sightings: classified.'],
    ['05:07', 'msg', 'waterboatman', 'does anyone know how to row backwards'],
    ['05:07', 'msg', 'newt', 'you are already rowing backwards'],
    ['05:07', 'msg', 'waterboatman', 'oh'],
    ['05:08', 'msg', 'mallard', 'made you all something'],
    ['05:08', 'msg', 'mallard', '    __'],
    ['05:08', 'msg', 'mallard', '___( o)>'],
    ['05:08', 'msg', 'mallard', "\\ <_. )"],
    ['05:08', 'msg', 'mallard', " `---'"],
    ['05:08', 'msg', 'newt', 'lol'],
    ['05:09', 'msg', 'frogspawn', 'how do you do the pictures'],
    ['05:09', 'msg', 'mallard', 'patience and a fixed width font'],
    ['05:10', 'act', 'pike', 'is lurking'],
    ['05:10', 'msg', 'newt', 'we know pike'],
    ['05:11', 'join', 'kingfisher', '(~kf@branch.overhang) has joined #thepond'],
    ['05:11', 'msg', 'kingfisher', 'got one'],
    ['05:11', 'quit', 'kingfisher', 'has quit (Ping timeout: too fast)'],
    ['05:12', 'msg', 'waterboatman', 'got what'],
    ['05:13', 'msg', 'heron', '.'],
    ['05:13', 'msg', 'mallard', 'heron has spoken'],
    ['05:14', 'nick', 'frogspawn', 'is now known as tadpole'],
    ['05:14', 'msg', 'tadpole', 'whoa'],
    ['05:14', 'msg', 'tadpole', 'i have a tail now'],
    ['05:15', 'msg', 'newt', 'it goes. give it a few weeks'],
    ['05:15', 'msg', 'tadpole', '  @..@'],
    ['05:15', 'msg', 'tadpole', ' (----)'],
    ['05:15', 'msg', 'tadpole', '( >__< )'],
    ['05:15', 'msg', 'tadpole', '^^ ~~ ^^'],
    ['05:15', 'msg', 'tadpole', "that's me in june"],
    ['05:16', 'join', 'coot', '(~coot@nest.island) has joined #thepond'],
    ['05:16', 'msg', 'coot', 'has anyone seen my nest it was on the island'],
    ['05:16', 'msg', 'mallard', 'it is still on the island coot'],
    ['05:17', 'msg', 'coot', 'ok'],
    ['05:17', 'quit', 'coot', 'has quit (Quit: going to look at the island)'],
    ['05:18', 'act', 'heron', 'catches something and says nothing about it'],
    ['05:19', 'msg', 'PondServ', 'Reminder: dawn chorus in 11 minutes. Blackbird has the solo.'],
  ];
  const COLOURS: Record<string, string> = {
    mallard: '#007f00', newt: '#9c009c', frogspawn: '#c46a00', tadpole: '#c46a00', heron: '#00007f', PondServ: '#7f0000',
    dragonfly: '#009393', waterboatman: '#7f7f00', pike: '#555', kingfisher: '#0050c8', coot: '#3a3a3a', reed: '#c00000', moorhen: '#b03060',
  };
  const RANKS: Record<string, string> = { heron: '@', PondServ: '@', mallard: '+', newt: '+' };
  const people = new Set(['heron', 'PondServ', 'mallard', 'newt', 'frogspawn', 'waterboatman', 'pike', 'moorhen', 'lily_pad', 'reed']);

  const log = document.getElementById('log')!;
  const nicks = document.getElementById('nicks')!;
  const count = document.getElementById('cr-count')!;
  const clock = document.getElementById('clock')!;
  const esc = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function drawNicks() {
    const order = (nick: string) => (RANKS[nick] === '@' ? 0 : RANKS[nick] === '+' ? 1 : 2);
    const list = [...people].sort((a, b) => order(a) - order(b) || a.localeCompare(b, 'en', { sensitivity: 'base' }));
    nicks.innerHTML = list.map(nick => `<li${nick === 'reed' ? ' class="cr-me"' : ''}>${RANKS[nick] ?? ''}${esc(nick)}</li>`).join('');
    count.textContent = String(people.size);
  }

  function add([time, kind, nick, text]: Line) {
    if (kind === 'join') people.add(nick);
    if (kind === 'quit') people.delete(nick);
    if (kind === 'nick') { const to = text.split(' ').pop()!; people.delete(nick); people.add(to); }
    const colour = COLOURS[nick] ?? '#000';
    const stamp = `<span class="cr-time">[${time}]</span> `;
    const body =
      kind === 'msg' ? `<span class="cr-nick" style="color:${colour}">&lt;${RANKS[nick] ?? ''}${esc(nick)}&gt;</span> <span class="cr-text">${esc(text)}</span>` :
      kind === 'act' ? `<span class="cr-act">* ${esc(nick)} ${esc(text)}</span>` :
      kind === 'join' ? `<span class="cr-join">*** ${esc(nick)} ${esc(text)}</span>` :
      kind === 'quit' ? `<span class="cr-quit">*** ${esc(nick)} ${esc(text)}</span>` :
      kind === 'nick' ? `<span class="cr-join">*** ${esc(nick)} ${esc(text)}</span>` :
      `<span class="cr-info">*** ${esc(text)}</span>`;
    const item = document.createElement('li');
    item.innerHTML = stamp + body;
    log.append(item);
    while (log.children.length > 120) log.firstElementChild?.remove();
    clock.textContent = time;
    log.scrollTop = log.scrollHeight;
    drawNicks();
  }

  const now = reducedMotion() ? LOG.length : 27;
  LOG.slice(0, now).forEach(add);
  drawNicks();
  let next = now;
  const tick = () => {
    if (next >= LOG.length) return;
    const line = LOG[next++];
    add(line);
    const following = LOG[next];
    const gap = following && following[2] === line[2] && following[0] === line[0] ? 140 : 520 + (next * 97) % 600;
    window.setTimeout(tick, gap);
  };
  if (next < LOG.length) window.setTimeout(tick, 900);

  const REPLIES: Line[] = [
    ['', 'msg', 'mallard', 'welcome reed'],
    ['', 'msg', 'heron', '.'],
    ['', 'act', 'pike', 'is lurking'],
    ['', 'msg', 'tadpole', 'hi!!!!'],
    ['', 'msg', 'newt', 'fair'],
    ['', 'msg', 'PondServ', 'Please keep the pond tidy. Thank you.'],
    ['', 'msg', 'waterboatman', 'which way is that'],
  ];
  let reply = 0;
  const say = document.getElementById('say') as HTMLFormElement;
  const input = document.getElementById('line') as HTMLInputElement;
  const stamp = () => {
    const [h, m] = (clock.textContent ?? '05:19').split(':').map(Number);
    const total = h * 60 + m + 1;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };
  say.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    const time = stamp();
    add(text.startsWith('/me ') ? [time, 'act', 'reed', text.slice(4)] : [time, 'msg', 'reed', text]);
    const answer = REPLIES[reply++ % REPLIES.length];
    window.setTimeout(() => add([clock.textContent ?? time, answer[1], answer[2], answer[3]]), reducedMotion() ? 0 : 1200);
  });

  onSquares(() => { log.scrollTop = log.scrollHeight; });
