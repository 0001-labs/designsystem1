/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type Mark = { at: [number, number]; text: string };
type Range = 'r' | 'w' | 's' | '-';

const files = assets(import.meta.url, { styles: ["./field-guide.css"] });

export default async function FieldGuide(ctx: Ctx<any>) {
  ctx.use(files);
  const BIRDS = [
    { n: 1, id: 'blue', name: 'Blue tit', latin: 'Cyanistes caeruleus', img: 'birdie-blue-tit.jpg', sex: 'adult',
      marks: [{ at: [0.32, 0.2], text: 'Blue cap, white rim' }, { at: [0.27, 0.29], text: 'Dark line through the eye' }, { at: [0.6, 0.38], text: 'Blue wings, one bar' }, { at: [0.36, 0.5], text: 'Plain yellow belly' }] as Mark[] },
    { n: 2, id: 'great', name: 'Great tit', latin: 'Parus major', img: 'birdie-great-tit.jpg', sex: 'male',
      marks: [{ at: [0.36, 0.2], text: 'Glossy black head' }, { at: [0.38, 0.3], text: 'White cheek' }, { at: [0.66, 0.34], text: 'White wing bar' }, { at: [0.27, 0.42], text: 'Black tie, broad in male' }] as Mark[] },
    { n: 3, id: 'longtail', name: 'Long-tailed tit', latin: 'Aegithalos c. caudatus', img: 'birdie-long-tailed-tit.jpg', sex: 'northern race',
      marks: [{ at: [0.31, 0.26], text: 'Tail longer than the bird' }, { at: [0.48, 0.38], text: 'Pink on the shoulder' }, { at: [0.6, 0.48], text: 'All-white head' }, { at: [0.45, 0.62], text: 'Body a ball' }] as Mark[] },
    { n: 4, id: 'wren', name: 'Wren', latin: 'Troglodytes troglodytes', img: 'birdie-wren.jpg', sex: 'singing',
      marks: [{ at: [0.08, 0.38], text: 'Tail cocked upright' }, { at: [0.33, 0.24], text: 'Pale stripe over the eye' }, { at: [0.42, 0.26], text: 'Song loud for its size' }, { at: [0.24, 0.55], text: 'Finely barred flanks' }] as Mark[] },
  ];
  const P = 8;
  const placed = (marks: Mark[]) => {
    let last = -2;
    const rows = marks
      .map((mark, index) => ({ ...mark, index }))
      .sort((a, b) => a.at[1] - b.at[1])
      .map(mark => {
        const row = Math.max(last + 2, Math.min(P - 1, Math.round(mark.at[1] * P - 0.5)));
        last = row;
        return { ...mark, row };
      });
    rows.forEach((mark, i) => (mark.row = Math.min(mark.row, P - 1 - 2 * (rows.length - 1 - i))));
    return rows;
  };
  const ACCOUNTS = [
    { id: 'blue', n: 1, name: 'Blue tit', latin: 'Cyanistes caeruleus', size: '11.5 cm',
      text: 'The only small bird here with a blue cap. Acrobatic at feeders, hanging beneath the nuts to eat. Sexes alike, the female’s blue a shade duller, the young washed yellow on the face.',
      voice: 'A scolding churr; song a high tsee-tsee-tsuhuhuhu.' },
    { id: 'great', n: 2, name: 'Great tit', latin: 'Parus major', size: '14 cm',
      text: 'Largest of the tits, a black tie the length of its yellow breast: broad to the legs in the male, narrow and broken in the female. Has more than forty calls; a call you cannot place is probably this.',
      voice: 'A ringing teacher, teacher, teacher.' },
    { id: 'longtail', n: 3, name: 'Long-tailed tit', latin: 'Aegithalos caudatus', size: '14 cm, of which tail 8',
      text: 'A pink and black ball of feathers on a stick. Moves in chattering family parties that cross a gap one bird at a time. Shown: the white-headed northern race, a winter visitor to the north-east.',
      voice: 'A thin srih-srih-srih and a rolling tsirrrup.' },
    { id: 'wren', n: 4, name: 'Wren', latin: 'Troglodytes troglodytes', size: '9.5 cm',
      text: 'Tiny, round and brown, the tail cocked straight up. Creeps like a mouse in the bottom of hedges, then sings from a stump: a clattering trill of five seconds, ten times louder than seems possible.',
      voice: 'A hard tek-tek and a dry churr.' },
  ];
  const MASK = [
    '..............##........', '.............###...#....', '..........#..##.........', '.........####...........',
    '........######..........', '.......#######..........', '........#######.........', '.......#########........',
    '..##...#########........', '.####..##########.......', '.####...#########.......', '..##....##########......',
    '.........#########......', '........###########.....', '.......############.....', '.......#############....',
    '........#############...', '.........##############.', '........###############.', '.......###############..',
    '......###############...', '.....##############.....', '....#########...........', '.....####...............',
  ];
  const RANGE: Record<string, (r: number, c: number) => Range> = {
    blue: r => (r >= 6 ? 'r' : 's'),
    great: r => (r >= 3 ? 'r' : '-'),
    longtail: (r, c) => (c < 6 ? '-' : r >= 12 ? 'r' : r >= 3 ? 'w' : '-'),
    wren: () => 'r',
  };
  const FILL: Record<Range, string> = { r: '#4f8f4a', w: '#5b86c2', s: 'url(#fg-dots)', '-': '#d9d9cf' };
  const map = (id: string) => {
    let cells = '';
    MASK.forEach((line, r) => [...line].forEach((ch, c) => {
      if (ch === '#') cells += `<rect x="${c}" y="${r}" width="1" height="1" fill="${FILL[RANGE[id](r, c)]}"/>`;
    }));
    return cells;
  };
  return <><AlignedStudy slug="field-guide" theme="light">{" "}<main class="stage fg">{" "}<div class="fg-page fg-verso" aria-hidden="true"></div>{" "}<div class="fg-page fg-recto" aria-hidden="true"></div>{" "}<header class="fg-plate-head">{" "}<p class="fg-plate-no">Plate 38</p>{" "}<h1>Tits and the Wren</h1>{" "}</header>{" "}{BIRDS.map(bird => (
      <figure class={`fg-bird fg-bird-${bird.n}`} id={`bird-${bird.id}`} tabindex="0" aria-labelledby={`cap-${bird.id}`}>{" "}<img src={`/examples/images/${bird.img}`} alt={`${bird.name}, ${bird.sex}`} />{" "}<svg class="fg-leaders" viewBox={`0 0 14 ${P}`} preserveAspectRatio="none" aria-hidden="true">{" "}{placed(bird.marks).map(mark => (
            <g>{" "}<path d={`M ${mark.at[0] * P} ${mark.at[1] * P} L ${P + 0.2} ${mark.row + 0.5} L ${P + 0.8} ${mark.row + 0.5}`} />{" "}<circle cx={mark.at[0] * P} cy={mark.at[1] * P} r="0.09" />{" "}</g>
          ))}{" "}</svg>{" "}<ul class="fg-marks">{" "}{placed(bird.marks).map(mark => <li style={`grid-row: ${mark.row + 1}`}>{mark.text}</li>)}{" "}</ul>{" "}<figcaption id={`cap-${bird.id}`}><b>{bird.n}</b> {bird.name} <i>{bird.sex}</i></figcaption>{" "}</figure>
    ))}{" "}<section class="fg-confuse" aria-labelledby="fg-confuse-title">{" "}<h2 id="fg-confuse-title">Not to be confused</h2>{" "}<div class="fg-head fg-head-blue" role="img" aria-label="Head of a blue tit"></div>{" "}<div class="fg-head fg-head-great" role="img" aria-label="Head of a great tit"></div>{" "}<dl>{" "}<div class="fg-cols"><dt></dt><dd>1 Blue tit</dd><dd>2 Great tit</dd></div>{" "}<div><dt>Cap</dt><dd>blue, rimmed white</dd><dd>glossy black</dd></div>{" "}<div><dt>Breast</dt><dd>plain, a smudge at most</dd><dd>split by a black tie</dd></div>{" "}<div><dt>Size</dt><dd>11.5 cm, a sparrow less</dd><dd>14 cm, a sparrow</dd></div>{" "}<div><dt>Call</dt><dd>tsee-tsee-tsuhuhu</dd><dd>teacher, teacher</dd></div>{" "}</dl>{" "}</section>{" "}<p class="fg-folio fg-folio-l">76</p>{" "}<svg class="fg-defs" aria-hidden="true" width="0" height="0">{" "}<defs><pattern id="fg-dots" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#d9d9cf"/><circle cx="0.5" cy="0.5" r="0.28" fill="#4f8f4a"/></pattern></defs>{" "}</svg>{" "}<div class="fg-accounts">{" "}{ACCOUNTS.map(account => (
        <article class="fg-account" id={`acc-${account.id}`}>{" "}<svg class="fg-map" viewBox="0 0 24 24" role="img" aria-label={`Range of the ${account.name.toLowerCase()}`} set:html={map(account.id)} />{" "}<h3><b>{account.n}</b> {account.name} <i>{account.latin}</i></h3>{" "}<p class="fg-size">{account.size}</p>{" "}<p class="fg-text">{account.text}</p>{" "}<p class="fg-voice"><span>Voice</span> {account.voice}</p>{" "}</article>
      ))}{" "}</div>{" "}<ul class="fg-legend" aria-label="Map key">{" "}<li><i style="background:#4f8f4a"></i>All year</li>{" "}<li><i style="background:#5b86c2"></i>Winter only</li>{" "}<li><i class="fg-scarce"></i>Scarce, local</li>{" "}<li><i style="background:#d9d9cf"></i>Absent</li>{" "}</ul>{" "}<p class="fg-folio fg-folio-r">77</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
