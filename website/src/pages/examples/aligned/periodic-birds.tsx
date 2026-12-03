/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type Family = 'tits' | 'thrushes' | 'songbirds' | 'corvids' | 'raptors' | 'waders' | 'water';
type Row = [string, string, Family, number, number, string | null, string];

const files = assets(import.meta.url, { styles: ["./periodic-birds.css"], scripts: ["./periodic-birds.client.ts"] });

export default async function PeriodicBirds(ctx: Ctx<any>) {
  ctx.use(files);
  const FAMILIES: { id: Family; name: string; note: string }[] = [
    { id: 'tits', name: 'Tits', note: 'Paridae and Aegithalidae' },
    { id: 'thrushes', name: 'Thrushes', note: 'Turdidae and the robin' },
    { id: 'songbirds', name: 'Other songbirds', note: 'Wrens, finches, starlings, swallows' },
    { id: 'corvids', name: 'Crows and woodpeckers', note: 'Corvidae, Picidae' },
    { id: 'raptors', name: 'Birds of prey', note: 'Falcons, hawks and owls' },
    { id: 'waders', name: 'Waders and auks', note: 'Shore and cliff' },
    { id: 'water', name: 'Waterbirds', note: 'Ducks, swans, herons, cranes' },
  ];
  const COLUMNS: { col: number; rows: number[]; birds: Row[] }[] = [
    { col: 1, rows: [1, 2, 3, 4], birds: [
      ['Bt', 'Blue tit', 'tits', 18, 11, 'blue-tit', 'Gardens, oak woods, nest boxes'],
      ['Gt', 'Great tit', 'tits', 24, 18, 'great-tit', 'Gardens and woods; “teacher, teacher”'],
      ['Lt', 'Long-tailed tit', 'tits', 17, 9, 'long-tailed-tit', 'Hedges, in roving flocks'],
      ['Ct', 'Coal tit', 'tits', 18, 9, null, 'Conifers; hoards seeds'],
    ] },
    { col: 2, rows: [2, 3, 4], birds: [
      ['Rb', 'Robin', 'thrushes', 21, 18, 'robin', 'Gardens and hedges; sings all winter'],
      ['Bb', 'Blackbird', 'thrushes', 37, 100, 'blackbird', 'Lawns at dusk, woodland edges'],
      ['St', 'Song thrush', 'thrushes', 34, 70, null, 'Hedgerows; breaks snails on a stone'],
    ] },
    { col: 7, rows: [2, 3, 4], birds: [
      ['Jy', 'Jay', 'corvids', 54, 170, 'jay', 'Oak woods; buries acorns in autumn'],
      ['Wp', 'Great spotted woodpecker', 'corvids', 38, 85, 'woodpecker', 'Woods; drums in early spring'],
      ['Mp', 'Magpie', 'corvids', 56, 220, null, 'Everywhere, loudly'],
    ] },
    { col: 8, rows: [2, 3, 4], birds: [
      ['Ke', 'Kestrel', 'raptors', 76, 200, 'kestrel', 'Hovers over verges and rough grass'],
      ['Bo', 'Barn owl', 'raptors', 89, 300, 'barn-owl', 'Field margins at dusk, old barns'],
      ['Sh', 'Sparrowhawk', 'raptors', 62, 240, null, 'Gardens, in a sudden pass'],
    ] },
    { col: 9, rows: [2, 3, 4], birds: [
      ['Oc', 'Oystercatcher', 'waders', 83, 540, 'oystercatcher', 'Shingle and estuary mud'],
      ['Pf', 'Puffin', 'waders', 55, 400, 'puffin', 'Sea cliffs, burrows in turf'],
      ['Cu', 'Curlew', 'waders', 90, 800, null, 'Moorland in spring, mudflats in winter'],
    ] },
    { col: 10, rows: [1, 2, 3, 4], birds: [
      ['Ma', 'Mallard', 'water', 90, 1100, 'mallard', 'Any water at all'],
      ['Kf', 'Kingfisher', 'water', 25, 40, 'kingfisher', 'Clear streams, a blue streak'],
      ['He', 'Grey heron', 'water', 175, 1500, 'heron', 'Still water, waiting'],
      ['Cr', 'Common crane', 'water', 220, 5500, 'crane', 'Wet fens; back after four centuries'],
    ] },
  ];
  const STRIP: Row[] = [
    ['Wr', 'Wren', 'songbirds', 15, 10, 'wren', 'Low cover; loud for its size'],
    ['Gf', 'Goldfinch', 'songbirds', 23, 16, 'goldfinch', 'Thistle and teasel heads'],
    ['Sg', 'Starling', 'songbirds', 40, 78, 'starling', 'Rooftops; murmurations at dusk'],
    ['Sw', 'Swallow', 'songbirds', 33, 19, 'swallow', 'Farmyards, April to September'],
  ];
  const placed = [
    ...COLUMNS.flatMap(c => c.birds.map((bird, i) => ({ bird, col: c.col, row: c.rows[i] }))),
    ...STRIP.map((bird, i) => ({ bird, col: 3 + i, row: 4 })),
  ].sort((a, b) => a.row - b.row || a.col - b.col);
  const tiles = placed.map(({ bird: [symbol, name, family, span, weight, photo, habitat], col, row }, i) => ({ n: i + 1, symbol, name, family, span, weight, photo, habitat, col, row }));
  const first = tiles[0];
  return <><AlignedStudy slug="periodic-birds" theme="light">{" "}<main class="stage periodic">{" "}<header class="head">{" "}<h1>The Periodic Table of Garden and Shore Birds</h1>{" "}<p>Twenty-four common elements of the British air, arranged by family. Wingspan in centimetres stands where the atomic mass would.</p>{" "}</header>{" "}<div class="table" role="list" aria-label="Twenty-four birds">{" "}{tiles.map(t => (
        <button
          type="button"
          role="listitem"
          class:list={['tile', t.family, { on: t.n === 1 }]}
          style={`grid-column: ${t.col}; grid-row: ${t.row}`}
          data-n={t.n}
          data-symbol={t.symbol}
          data-name={t.name}
          data-family={FAMILIES.find(f => f.id === t.family)!.name}
          data-span={t.span}
          data-weight={t.weight}
          data-photo={t.photo ?? ''}
          data-habitat={t.habitat}
          aria-label={`${t.n}, ${t.name}`}
        >{" "}<span class="n">{t.n}</span>{" "}<span class="span">{t.span}</span>{" "}<b class="symbol">{t.symbol}</b>{" "}<span class="name">{t.name}</span>{" "}</button>
      ))}{" "}<section class="detail" id="detail" aria-live="polite" style="grid-column: 3 / span 4; grid-row: 1 / span 3">{" "}<div class="plate" id="plate">{" "}<img id="photo" src={`/examples/images/birdie-${first.photo}.jpg`} alt={first.name} />{" "}<b class="ghost" id="ghost" aria-hidden="true"></b>{" "}</div>{" "}<div class="facts">{" "}<p class="big"><span id="d-n">{first.n}</span><b id="d-symbol">{first.symbol}</b></p>{" "}<h2 id="d-name">{first.name}</h2>{" "}<p id="d-family" class="family">{FAMILIES.find(f => f.id === first.family)!.name}</p>{" "}<dl>{" "}<div><dt>Wingspan</dt><dd><span id="d-span">{first.span}</span> cm</dd></div>{" "}<div><dt>Weight</dt><dd><span id="d-weight">{first.weight}</span> g</dd></div>{" "}</dl>{" "}<p id="d-habitat" class="habitat">{first.habitat}</p>{" "}</div>{" "}</section>{" "}</div>{" "}<aside class="legend" aria-label="How to read a tile">{" "}<div class="tile sample songbirds" aria-hidden="true">{" "}<span class="n">17</span><span class="span">15</span><b class="symbol">Wr</b><span class="name">Wren</span>{" "}</div>{" "}<ul>{" "}<li><b>17</b> its place in the table</li>{" "}<li><b>15</b> wingspan in centimetres</li>{" "}<li><b>Wr</b> its symbol</li>{" "}</ul>{" "}</aside>{" "}<ul class="key" aria-label="Families">{" "}{FAMILIES.map(f => <li class={f.id}><i></i><span><b>{f.name}</b> {f.note}</span></li>)}{" "}</ul>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
