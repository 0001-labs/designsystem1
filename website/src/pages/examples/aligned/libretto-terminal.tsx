/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./libretto-terminal.css"], scripts: ["./libretto-terminal.client.ts"] });

export default async function LibrettoTerminal(ctx: Ctx<any>) {
  ctx.use(files);
  const securities = [
    ['GAZZA', 'La gazza, soprano', 48.1, 1.35, 412],
    ['LIVIA', 'Contessa Livia, mezzo', 36.85, -0.4, 388],
    ['NINO', 'Nino, gardener, tenor', 29.4, 2.1, 301],
    ['PODST', 'Il podestà, bass', 61.2, -3.75, 97],
    ['SOLE', 'Aria: Chi ruba il sole', 72.55, 4.8, 64],
    ['NOTTE', 'Aria: Notte, sorella', 18.3, -0.25, 41],
    ['TEGOL', 'Duet: Fra le tegole', 44.0, 0.9, 120],
    ['CORO', 'Chorus: Campane', 12.65, 0.15, 210],
    ['ANELL', 'The gold ring, prop', 88.1, 6.4, 18],
    ['SCALA', 'The ladder, prop', 5.2, -0.6, 7],
  ] as const;
  const asks = [
    ['45.10', '4', 'NINO', 'Scendo, scendo, se la scala tiene.', 'I’m coming down, if the ladder holds.'],
    ['44.80', '2', 'NINO', 'Non io, non io: la gazza l’ha preso!', 'Not me, not me: the magpie took it!'],
    ['44.40', '6', 'NINO', 'Sul tetto, signora, fra le tegole.', 'On the roof, my lady, among the tiles.'],
  ] as const;
  const bids = [
    ['43.90', '3', 'LIVIA', 'Dove sei, ladro mio?', 'Where are you, my thief?'],
    ['43.60', '5', 'LIVIA', 'Rendimi l’anello e ti perdono.', 'Give me back the ring and I forgive you.'],
    ['43.20', '1', 'LIVIA', 'Chi ruba il sole ruba anche me.', 'Whoever steals the sun steals me too.'],
  ] as const;
  const news = [
    ['21:23', 'II/5', 'Curtain. Nino hangs from the gutter by one hand.'],
    ['21:20', 'II/5', 'Bells. The chorus, in nightshirts, fills the square.'],
    ['21:19', 'II/4', 'The podestà’s lantern appears at the end of the street.', true],
    ['21:15', 'II/4', 'Duet. Nino climbs, Livia holds the ladder; the ring glints between them.'],
    ['21:11', 'II/3', 'Nino sets a ladder against the wall. It is one rung too short.'],
    ['21:07', 'II/2', 'Livia at her window, candle in hand. She does not see the bird.'],
    ['21:04', 'II/1', 'The magpie lands on the bell tower with something bright in its beak.', true],
    ['21:02', 'II/1', 'Night. The roofs of San Vito under a low moon.'],
    ['20:31', 'I/6', 'Interval. Bar reports heavy trading in prosecco.'],
    ['20:24', 'I/6', 'Unconfirmed: the magpie will return the ring in the third act.'],
    ['20:12', 'I/4', 'The podestà accuses the gardener before the whole town.'],
    ['19:58', 'I/2', 'Livia’s ring left on the sill to dry after washing.'],
    ['19:45', 'I/1', 'Overture. Strings short, horns long.'],
  ] as const;
  const fmt = (n: number) => n.toFixed(2);
  return <><AlignedStudy slug="libretto-terminal" theme="dark">{" "}<main class="stage term">{" "}<nav class="keys" aria-label="Function keys">{" "}{[['F1', 'HELP'], ['F2', 'LIBR'], ['F3', 'ACTS'], ['F4', 'CAST'], ['F5', 'SCORE'], ['F8', 'NEWS'], ['F9', 'BOOK'], ['F10', 'CURTAIN']].map(([k, w]) => <span><b>{k}</b>{w}</span>)}{" "}</nav>{" "}<p class="cmd"><span class="prompt">GAZZA &lt;OPERA&gt; GO</span><span class="where">La gazza d’oro, E. Valli 1871. Teatro Civico, second act</span><span class="clock" id="clock">21:23:07</span></p>{" "}<section class="pane watch" aria-label="Monitor">{" "}<h2><b>1</b> MONITOR <span>cast and numbers</span></h2>{" "}<table>{" "}<thead><tr><th>TICKER</th><th class="name">NAME</th><th>LAST</th><th>CHG</th><th>%CHG</th><th>BARS</th></tr></thead>{" "}<tbody id="watch">{" "}{securities.map(([t, name, last, chg, vol]) => (
            <tr data-ticker={t} data-last={last} data-chg={chg}>{" "}<td class="tk">{t}</td><td class="name">{name}</td><td class="last">{fmt(last)}</td>{" "}<td class:list={['chg', chg >= 0 ? 'up' : 'dn']}>{chg >= 0 ? '+' : ''}{fmt(chg)}</td>{" "}<td class:list={['pct', chg >= 0 ? 'up' : 'dn']}>{(chg / (last - chg) * 100).toFixed(1)}%</td><td class="vol">{vol}</td>{" "}</tr>
          ))}{" "}</tbody>{" "}</table>{" "}</section>{" "}<section class="pane book" aria-label="Order book">{" "}<h2><b>2</b> BOOK TEGOL <span>duet, act II scene 4</span></h2>{" "}<div class="rows" id="book">{" "}<p class="bh"><span>PRICE</span><span>SZ</span><span>VOICE</span><span>LINE</span></p>{" "}{asks.map(([p, s, who, line, en]) => <p class="ask" tabindex="0" data-en={en}><span>{p}</span><span>{s}</span><span>{who}</span><span lang="it">{line}</span></p>)}{" "}<p class="spread"><span>0.50</span><span></span><span>SPREAD</span><span>the ladder between them</span></p>{" "}{bids.map(([p, s, who, line, en]) => <p class="bid" tabindex="0" data-en={en}><span>{p}</span><span>{s}</span><span>{who}</span><span lang="it">{line}</span></p>)}{" "}</div>{" "}<p class="transl" id="transl" aria-live="polite"><b>TRANSL</b> <span>point at a line for its English</span></p>{" "}</section>{" "}<section class="pane sales" aria-label="Time and sales">{" "}<h2><b>5</b> TIME AND SALES <span>lines sung, act II</span></h2>{" "}<ol>{" "}{[
          ['21:16:58', '43.90', '3', 'LIVIA', 'Dove sei, ladro mio?'],
          ['21:16:41', '44.40', '6', 'NINO', 'Sul tetto, signora, fra le tegole.'],
          ['21:16:20', '43.60', '2', 'LIVIA', 'Non ti vedo, ma ti sento.'],
          ['21:15:52', '44.10', '4', 'NINO', 'Tenga la scala, per carità.'],
          ['21:15:30', '42.80', '1', 'GAZZA', 'Cra! Cra!'],
          ['21:15:02', '43.00', '8', 'CORO', 'Dormite, dormite, gente di San Vito.'],
          ['21:14:37', '41.90', '2', 'PODST', 'Chi va là? Chi canta a quest’ora?'],
          ['21:14:05', '42.20', '5', 'LIVIA', 'Luna, non dirlo a nessuno.'],
        ].map(([t, p, sz, who, line]) => <li><span class="t">{t}</span><span>{p}</span><span>{sz}</span><span class="who">{who}</span><span class="l" lang="it">{line}</span></li>)}{" "}</ol>{" "}</section>{" "}<section class="pane chart" aria-label="Chart of the aria by scene">{" "}<h2><b>3</b> GP SOLE <span>intensity by scene, three acts</span></h2>{" "}<svg id="chart" aria-hidden="true"></svg>{" "}</section>{" "}<section class="pane news" aria-label="Stage directions">{" "}<h2><b>4</b> TOP STAGE DIRECTIONS <span>newest first</span></h2>{" "}<ol>{" "}{news.map(([time, scene, line, hot]) => <li class:list={{ hot }}><span class="t">{time}</span><span class="s">{scene}</span><span class="l">{line}</span></li>)}{" "}</ol>{" "}</section>{" "}<p class="status"><b>LIVE</b> Act II ends 21:24. Interval 25 min. Act III quotes open at 21:49.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
