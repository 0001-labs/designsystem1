/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, Fragment } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type Suit = 's' | 'h' | 'd' | 'c';
type Card = { rank: string; suit: Suit };

const files = assets(import.meta.url, { styles: ["./playing-cards.css"], scripts: ["./playing-cards.client.ts"] });

export default async function PlayingCards(ctx: Ctx<any>) {
  ctx.use(files);
  const SUIT_NAME: Record<Suit, string> = { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' };
  const RANK_NAME: Record<string, string> = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };
  const parse = (text: string): Card => ({ rank: text.slice(0, -1), suit: text.slice(-1) as Suit });
  const name = (card: Card) => `${RANK_NAME[card.rank] ?? card.rank} of ${SUIT_NAME[card.suit]}`;
  const PIPS: Record<string, [number, number][]> = {
    '2': [[2, 1], [2, 5]],
    '3': [[2, 1], [2, 3], [2, 5]],
    '4': [[1, 1], [3, 1], [1, 5], [3, 5]],
    '5': [[1, 1], [3, 1], [2, 3], [1, 5], [3, 5]],
    '6': [[1, 1], [3, 1], [1, 3], [3, 3], [1, 5], [3, 5]],
    '7': [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [1, 5], [3, 5]],
    '8': [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [2, 4], [1, 5], [3, 5]],
    '9': [[1, 1], [3, 1], [1, 2], [3, 2], [2, 3], [1, 4], [3, 4], [1, 5], [3, 5]],
    '10': [[1, 1], [3, 1], [2, 2], [1, 2], [3, 2], [1, 4], [3, 4], [2, 4], [1, 5], [3, 5]],
  };
  function court(rank: string) {
    const crown = rank === 'K'
      ? '<polygon class="y" points="2,2 2,0 3,1 4.5,0 6,1 7,0 7,2"/>'
      : rank === 'Q'
        ? '<polygon class="y" points="3,2 3,1 4,1.5 4.5,0.5 5,1.5 6,1 6,2"/>'
        : '<rect class="i" x="2" y="1" width="5" height="1"/><polygon class="y" points="6,1 9,0 7,2"/>';
    const hair = rank === 'Q'
      ? '<rect class="k" x="2" y="2" width="1" height="3"/><rect class="k" x="6" y="2" width="1" height="3"/>'
      : '<rect class="k" x="2" y="2" width="1" height="2"/><rect class="k" x="6" y="2" width="1" height="2"/>';
    const beard = rank === 'K' ? '<polygon class="k" points="3,4 6,4 4.5,5"/>' : '';
    const robe = rank === 'K'
      ? '<rect class="i" x="0" y="5" width="4" height="2"/><rect class="b" x="5" y="5" width="4" height="2"/><rect class="y" x="4" y="5" width="1" height="2"/>'
      : rank === 'Q'
        ? '<rect class="b" x="0" y="5" width="9" height="2"/><rect class="i" x="0" y="5" width="1" height="1"/><rect class="i" x="2" y="5" width="1" height="1"/><rect class="i" x="1" y="6" width="1" height="1"/><rect class="i" x="3" y="6" width="1" height="1"/><rect class="y" x="4" y="5" width="1" height="2"/><rect class="i" x="6" y="5" width="1" height="1"/><rect class="i" x="8" y="5" width="1" height="1"/><rect class="i" x="5" y="6" width="1" height="1"/><rect class="i" x="7" y="6" width="1" height="1"/>'
        : '<rect class="y" x="0" y="5" width="9" height="2"/><rect class="i" x="1" y="5" width="1" height="2"/><rect class="b" x="3" y="5" width="1" height="2"/><rect class="i" x="5" y="5" width="1" height="2"/><rect class="b" x="7" y="5" width="1" height="2"/>';
    const held = rank === 'K'
      ? '<rect class="k" x="8" y="1" width="0.25" height="4"/><polygon class="y" points="8.125,0 8.6,0.6 8.125,1.2 7.65,0.6"/>'
      : rank === 'Q'
        ? '<rect class="k" x="0.9" y="2" width="0.2" height="3"/><circle class="i" cx="1" cy="1.6" r="0.6"/>'
        : '<rect class="k" x="0.9" y="0.6" width="0.2" height="4.4"/><polygon class="b" points="1,0 2,1 1,1.6"/>';
    const half = `<polygon class="b" points="0,5 2,4 7,4 9,5"/><rect class="b" x="2" y="4" width="5" height="1"/>${robe}${crown}${hair}<rect class="f" x="3" y="2" width="3" height="2"/><rect class="k" x="3.5" y="2.6" width="0.5" height="0.4"/><rect class="k" x="5" y="2.6" width="0.5" height="0.4"/>${beard}${held}`;
    return `<svg class="pc-court" viewBox="0 0 9 15" aria-hidden="true"><g>${half}</g><g transform="rotate(180 4.5 7.5)">${half}</g><rect class="band" x="0" y="7" width="9" height="1"/><use href="#pc-${'x'}" /></svg>`;
  }
  function face(card: Card, extra = '') {
    const { rank, suit } = card;
    const pip = (column: number, row: number, flip = false) => `<svg class="pc-pip${flip ? ' flip' : ''}" style="grid-column:${column + 1};grid-row:${row + 1}" viewBox="0 0 20 20" aria-hidden="true"><use href="#pc-${suit}"/></svg>`;
    let middle = '';
    if (rank === 'A') middle = `<svg class="pc-ace" viewBox="0 0 20 20" aria-hidden="true"><use href="#pc-${suit}"/></svg>`;
    else if (PIPS[rank]) middle = PIPS[rank].map(([column, row]) => pip(column, row, row > 3)).join('');
    else middle = court(rank).replace('<use href="#pc-x" />', `<svg x="4" y="7" width="1" height="1" viewBox="0 0 20 20"><use class="w" href="#pc-${suit}"/></svg>`);
    const index = (flip: boolean) => `<span class="pc-rank${flip ? ' flip' : ''}">${rank}</span><svg class="pc-small${flip ? ' flip' : ''}" viewBox="0 0 20 20" aria-hidden="true"><use href="#pc-${suit}"/></svg>`;
    return `<div class="pc-card pc-${suit}${extra}" role="img" aria-label="${name(card)}">${index(false)}${middle}${index(true)}</div>`;
  }
  const back = (top: number) => `<div class="pc-card pc-back" style="top:calc(${top} * var(--u))" role="img" aria-label="Face down"></div>`;
  const PILES: { down: number; up: string[] }[] = [
    { down: 0, up: ['Ks', 'Qh', 'Jc', '10d', '9s'] },
    { down: 1, up: ['6h'] },
    { down: 2, up: ['Jd', '10c', '9h', '8c'] },
    { down: 3, up: ['Qc'] },
    { down: 4, up: ['8d', '7s'] },
    { down: 5, up: ['Kh', 'Qs', 'Jh'] },
    { down: 6, up: ['5c', '4d'] },
  ];
  const FOUNDATIONS: { suit: Suit; top: string | null }[] = [
    { suit: 's', top: '3s' }, { suit: 'h', top: 'Ah' }, { suit: 'd', top: null }, { suit: 'c', top: '2c' },
  ];
  const STOCK = ['Ad', '7h', '3d', 'Kc', '6s', '2d', '5h'].map(parse);
  const piles = PILES.map(({ down, up }) => {
    let html = '';
    for (let i = 0; i < down; i++) html += back(i);
    up.forEach((text, i) => { html += face(parse(text)).replace('class="pc-card', `style="top:calc(${down + i * 2} * var(--u))" class="pc-card`); });
    return { html, rows: down + (up.length - 1) * 2 + 7, label: `${down} face down, ${up.map(t => name(parse(t))).join(', ')}` };
  });
  const waste = STOCK.map((card, i) => face(card, ' pc-dealt').replace('class="pc-card', `data-i="${i}" class="pc-card`)).join('');
  const king = face(parse('Kd'), ' pc-big');
  return <><AlignedStudy slug="playing-cards" theme="dark">{" "}<main class="stage pc">{" "}<svg width="0" height="0" class="pc-defs" aria-hidden="true">{" "}<defs>{" "}<g id="pc-d"><polygon points="10,1 18,10 10,19 2,10" /></g>{" "}<g id="pc-h"><circle cx="6" cy="7.4" r="4.3" /><circle cx="14" cy="7.4" r="4.3" /><polygon points="1.9,9 10,18.6 18.1,9 10,7" /></g>{" "}<g id="pc-s"><circle cx="6" cy="11.6" r="4" /><circle cx="14" cy="11.6" r="4" /><polygon points="2.2,10.2 10,1.4 17.8,10.2 10,12" /><polygon points="10,11 13.4,19 6.6,19" /></g>{" "}<g id="pc-c"><circle cx="10" cy="5.6" r="4.2" /><circle cx="5.2" cy="12.2" r="4.2" /><circle cx="14.8" cy="12.2" r="4.2" /><polygon points="10,9 13.4,19 6.6,19" /></g>{" "}</defs>{" "}</svg>{" "}<h1 class="pc-title">Patience, <span>for one player and a long evening</span></h1>{" "}<div class="pc-table" id="table">{" "}<figure class="pc-show">{" "}<Fragment set:html={king} />{" "}<figcaption>The king of diamonds, three times life size: crown, face, beard and robe, every block of him a whole square.</figcaption>{" "}</figure>{" "}<div class="pc-game">{" "}<button type="button" class="pc-stock" id="stock" aria-label="Deal a card from the stock">{" "}<span class="pc-card pc-back" aria-hidden="true"></span>{" "}<span class="pc-left" id="left"></span>{" "}</button>{" "}<div class="pc-waste" id="waste" aria-live="polite" aria-label="Waste"><Fragment set:html={waste} /></div>{" "}{FOUNDATIONS.map(({ suit, top }, i) => (
          <div class={`pc-found pc-${suit}`} style={`--col:${i + 4}`} aria-label={`Foundation, ${SUIT_NAME[suit]}`}>{" "}<svg class="pc-slot" viewBox="0 0 20 20" aria-hidden="true"><use href={`#pc-${suit}`} /></svg>{" "}{top && <Fragment set:html={face(parse(top))} />}{" "}</div>
        ))}{" "}{piles.map(({ html, rows, label }) => <div class="pc-pile" style={`--rows:${rows}`} aria-label={label} set:html={html} />)}{" "}</div>{" "}</div>{" "}<svg class="pc-print" viewBox="0 0 41 9" aria-hidden="true">{" "}<path id="pc-arc-1" d="M 1 1 Q 20.5 9 40 1" fill="none" />{" "}<path id="pc-arc-2" d="M 4 3.4 Q 20.5 11 37 3.4" fill="none" />{" "}<path class="pc-rule" d="M 1 0.2 Q 20.5 8.2 40 0.2" />{" "}<text class="pc-arc-a"><textPath href="#pc-arc-1" startOffset="50%" text-anchor="middle">Kings only on empty columns ♦ Aces build up by suit ♦ Turn one at a time</textPath></text>{" "}<text class="pc-arc-b"><textPath href="#pc-arc-2" startOffset="50%" text-anchor="middle">Patience pays nothing but the evening</textPath></text>{" "}</svg>{" "}<p class="pc-house">Table 7, the back room of the Hare &amp; Lantern. Cards shuffled by Aunt Wilhelmina, who does not lose.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
