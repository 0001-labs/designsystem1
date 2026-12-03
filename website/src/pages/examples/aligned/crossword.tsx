/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets, defineVars } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type Slot = { n: number; dir: 'a' | 'd'; r: number; c: number; word: string; cells: [number, number][] };

const files = assets(import.meta.url, { styles: ["./crossword.css"] });

export default async function Crossword(ctx: Ctx<any>) {
  ctx.use(files);
  const GRID = [
    'costume#fur',
    'o#a#n#m#o#a',
    'mad#cabaret',
    'p###l#e#e##',
    'apple#river',
    's#r#####e#e',
    'swamp#lyric',
    '##i#i#u###e',
    'horizon#ski',
    'a#i#z#a#o#p',
    'tie#acrobat',
  ];
  const YESTERDAY = [
    'veranda#day',
    'i#a#o#r#e#a',
    'lot#blossom',
    'l###l#m#k##',
    'angle#attic',
    'g#o#####o#o',
    'elbow#depot',
    '##l#r#i###t',
    'opinion#sea',
    'r#n#s#e#k#g',
    'bus#turbine',
  ];
  const CLUES: Record<string, string> = {
    costume: 'Outfit for a fancy-dress party',
    fur: 'Coat of a fox',
    mad: 'Hopping ___, very angry',
    cabaret: 'Night-club show of songs and sketches',
    apple: 'Fruit in a strudel',
    river: 'The Thames or the Danube',
    swamp: 'Wet, spongy ground where alligators lurk',
    lyric: 'Words of a song',
    horizon: 'Line where the sea seems to meet the sky',
    ski: 'Glide down a snowy slope',
    tie: 'Draw, in a football match',
    acrobat: 'Tumbler on the circus trapeze',
    compass: 'Its needle points north',
    hat: 'Bowler or beret',
    sad: 'Down in the dumps',
    prairie: 'Grassland of the Midwest',
    uncle: 'Father’s brother',
    pizza: 'Margherita, for one',
    ember: 'Glowing coal in a dying fire',
    lunar: 'Of the moon',
    forever: 'For all time',
    sob: 'Cry noisily',
    rat: 'Rodent led away by the Pied Piper',
    receipt: 'Proof of purchase from the till',
  };
  function number(grid: string[]) {
    const size = grid.length;
    const open = (r: number, c: number) => r >= 0 && c >= 0 && r < size && c < size && grid[r][c] !== '#';
    const numbers: number[][] = grid.map(row => [...row].map(() => 0));
    const slots: Slot[] = [];
    let n = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!open(r, c)) continue;
        const across = !open(r, c - 1) && open(r, c + 1);
        const down = !open(r - 1, c) && open(r + 1, c);
        if (!across && !down) continue;
        numbers[r][c] = ++n;
        for (const dir of ['a', 'd'] as const) {
          if ((dir === 'a' && !across) || (dir === 'd' && !down)) continue;
          const cells: [number, number][] = [];
          for (let k = 0; ; k++) {
            const rr = dir === 'd' ? r + k : r;
            const cc = dir === 'a' ? c + k : c;
            if (!open(rr, cc)) break;
            cells.push([rr, cc]);
          }
          slots.push({ n, dir, r, c, cells, word: cells.map(([rr, cc]) => grid[rr][cc]).join('') });
        }
      }
    }
    return { numbers, slots };
  }
  const today = number(GRID);
  const across = today.slots.filter(s => s.dir === 'a');
  const down = today.slots.filter(s => s.dir === 'd');
  const yesterday = number(YESTERDAY).numbers;
  return <><AlignedStudy slug="crossword" theme="light">{" "}<main class="stage puzzle">{" "}<header class="masthead">{" "}<p class="paper">The Evening Courier</p>{" "}<p class="edition">Saturday 14 November 2026<br />Puzzles, page 38</p>{" "}</header>{" "}<h1 class="title">Quick crossword <span>No. 4,812</span></h1>{" "}<p class="setter">Set by Kittiwake</p>{" "}<div class="grid" id="grid" data-own-keys role="grid" aria-label="Crossword grid, eleven by eleven">{" "}{GRID.map((row, r) => (
        <div class="row" role="row">{" "}{[...row].map((ch, c) => ch === '#'
            ? <span class="block" role="gridcell" aria-hidden="true"></span>
            : (
              <label class="cell" role="gridcell">{" "}{today.numbers[r][c] > 0 && <span class="num">{today.numbers[r][c]}</span>}{" "}<input
                  maxlength="1"
                  autocomplete="off"
                  autocapitalize="characters"
                  spellcheck="false"
                  data-r={r}
                  data-c={c}
                  data-answer={ch}
                  aria-label={`Row ${r + 1}, column ${c + 1}`}
                />{" "}</label>
            ))}{" "}</div>
      ))}{" "}</div>{" "}<div class="actions">{" "}<button type="button" id="check">Check</button>{" "}<button type="button" id="clear">Clear</button>{" "}<p class="status" id="status" aria-live="polite">Click a square and type. Arrows move; click it again to turn.</p>{" "}</div>{" "}<section class="clues across" aria-labelledby="across-title">{" "}<h2 id="across-title">Across</h2>{" "}<ol>{" "}{across.map(s => (
          <li data-slot={`${s.n}a`}><b>{s.n}</b><span>{CLUES[s.word]} <i>({s.word.length})</i></span></li>
        ))}{" "}</ol>{" "}</section>{" "}<section class="clues down" aria-labelledby="down-title">{" "}<h2 id="down-title">Down</h2>{" "}<ol>{" "}{down.map(s => (
          <li data-slot={`${s.n}d`}><b>{s.n}</b><span>{CLUES[s.word]} <i>({s.word.length})</i></span></li>
        ))}{" "}</ol>{" "}</section>{" "}<figure class="yesterday">{" "}<figcaption>Yesterday’s solution, No. 4,811</figcaption>{" "}<div class="mini" aria-hidden="true">{" "}{YESTERDAY.map((row, r) => [...row].map((ch, c) => ch === '#'
          ? <span class="b"></span>
          : <span>{yesterday[r][c] > 0 && <i>{yesterday[r][c]}</i>}{ch}</span>))}{" "}</div>{" "}</figure>{" "}<p class="footnote">Tomorrow: the Sunday Cryptic, set by Plover. Prize of a fountain pen for the first correct entry opened on Thursday.</p>{" "}</main>{" "}</AlignedStudy>{" "}<script set:html={defineVars({ slots: today.slots.map(s => ({ id: `${s.n}${s.dir}`, dir: s.dir, cells: s.cells })) }, "\n  const grid = document.getElementById('grid');\n  const inputs = [...grid.querySelectorAll('input')];\n  const at = new Map(inputs.map(i => [`${i.dataset.r},${i.dataset.c}`, i]));\n  const status = document.getElementById('status');\n  let dir = 'a';\n  let current = null;\n\n  const slotFor = (input, d) => slots.find(s => s.dir === d && s.cells.some(([r, c]) => r === +input.dataset.r && c === +input.dataset.c));\n  function paint() {\n    inputs.forEach(i => i.parentElement.classList.remove('word'));\n    document.querySelectorAll('.clues li').forEach(li => li.classList.remove('on'));\n    if (!current) return;\n    const slot = slotFor(current, dir) || slotFor(current, dir === 'a' ? 'd' : 'a');\n    if (!slot) return;\n    dir = slot.dir;\n    slot.cells.forEach(([r, c]) => at.get(`${r},${c}`).parentElement.classList.add('word'));\n    document.querySelector(`[data-slot=\"${slot.id}\"]`)?.classList.add('on');\n  }\n  function go(input) { if (input) { input.focus(); input.select(); } }\n  function step(input, delta) {\n    const slot = slotFor(input, dir);\n    if (!slot) return;\n    const k = slot.cells.findIndex(([r, c]) => r === +input.dataset.r && c === +input.dataset.c);\n    const next = slot.cells[k + delta];\n    if (next) go(at.get(`${next[0]},${next[1]}`));\n  }\n  function move(input, dr, dc) {\n    let r = +input.dataset.r;\n    let c = +input.dataset.c;\n    for (let k = 0; k < 11; k++) {\n      r += dr; c += dc;\n      const next = at.get(`${r},${c}`);\n      if (next) { dir = dc ? 'a' : 'd'; go(next); return; }\n    }\n  }\n\n  inputs.forEach(input => {\n    input.addEventListener('mousedown', () => {\n      if (document.activeElement === input) { dir = dir === 'a' ? 'd' : 'a'; requestAnimationFrame(paint); }\n    });\n    input.addEventListener('focus', () => { current = input; paint(); });\n    input.addEventListener('input', () => {\n      const letter = input.value.replace(/[^a-z]/gi, '').slice(-1).toUpperCase();\n      input.value = letter;\n      input.parentElement.classList.remove('wrong');\n      if (letter) step(input, 1);\n    });\n    input.addEventListener('keydown', event => {\n      const keys = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };\n      if (keys[event.key]) { event.preventDefault(); move(input, ...keys[event.key]); return; }\n      if (event.key === 'Backspace' && !input.value) { event.preventDefault(); step(input, -1); return; }\n      if (event.key === ' ') { event.preventDefault(); dir = dir === 'a' ? 'd' : 'a'; paint(); }\n    });\n  });\n\n  document.getElementById('check').addEventListener('click', () => {\n    let wrong = 0;\n    let empty = 0;\n    inputs.forEach(i => {\n      const ok = i.value.toLowerCase() === i.dataset.answer;\n      i.parentElement.classList.toggle('wrong', !!i.value && !ok);\n      if (!i.value) empty++;\n      else if (!ok) wrong++;\n    });\n    status.textContent = wrong\n      ? `${wrong} ${wrong === 1 ? 'letter is' : 'letters are'} wrong, marked in red.`\n      : empty ? `All correct so far; ${empty} squares to go.` : 'Solved. Every letter is right.';\n  });\n  document.getElementById('clear').addEventListener('click', () => {\n    inputs.forEach(i => { i.value = ''; i.parentElement.classList.remove('wrong'); });\n    status.textContent = 'Cleared. Click a square and type.';\n    go(inputs[0]);\n  });\n")} />{" "}</>;
}
