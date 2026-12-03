/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./annual-report.css"], scripts: ["./annual-report.client.ts"] });

export default async function AnnualReport(ctx: Ctx<any>) {
  ctx.use(files);
  const REVENUE = [
    { key: 'keeping', label: 'Keeping contracts', n: 54, colour: '#ffffff' },
    { key: 'fog', label: 'Fog signals, sounded on request', n: 17, colour: '#9cc9c7' },
    { key: 'cottages', label: 'Keepers’ cottages let to visitors', n: 14, colour: '#f3b21b' },
    { key: 'lenses', label: 'Lens polishing and restoration', n: 9, colour: '#4f8a8f' },
    { key: 'shop', label: 'Shop, mostly postcards', n: 6, colour: '#e0412d' },
  ];
  const STAFF = [
    { key: 'keepers', label: 'Keepers', n: 141, colour: '#ffffff' },
    { key: 'engineers', label: 'Engineers', n: 38, colour: '#f3b21b' },
    { key: 'cottage', label: 'Cottage staff', n: 19, colour: '#9cc9c7' },
    { key: 'office', label: 'Head office', n: 14, colour: '#4f8a8f' },
  ];
  const LIGHTHOUSE = [
    'bb.....#...',
    'BBBBBBBL...',
    'bb....===..',
    '......RRR..',
    '......WWW..',
    '......RRR..',
    '.....WWWWW.',
    '~~~~~~~~~~~',
  ];
  const PAINT: Record<string, string> = { b: '#3a7774', B: '#f7dd8a', L: '#f3b21b', '#': '#e0412d', '=': '#dfe8e7', R: '#e0412d', W: '#ffffff', '~': '#2f6a70' };
  const cells = (groups: { key: string; n: number; colour: string }[]) => groups.flatMap(group => Array.from({ length: group.n }, () => group));
  return <><AlignedStudy slug="annual-report" theme="light">{" "}<main class="stage report">{" "}<header class="masthead">{" "}<p class="company">Northern Light Keepers plc</p>{" "}<p class="year">Annual report and accounts, year to 31 March 2026</p>{" "}</header>{" "}<section class="headline">{" "}<p class="figure">359,160</p>{" "}<h1>hours of light across our 41 stations. Not one of them went dark.</h1>{" "}</section>{" "}<article class="letter">{" "}<h2>From the chair</h2>{" "}<p>Our competitors automated in 1998. We did not, and for a long time that looked like the mistake the analysts said it was.</p>{" "}<p>This year it looked different. Three coastal authorities renewed for ten years, citing the same thing: a person on the gallery at three in the morning notices what a sensor does not. Revenue rose 11 per cent to £48.2 million.</p>{" "}<p>We sold one decommissioned foghorn, to a jazz musician, and let the keepers’ cottages for 4,100 nights. The board recommends a dividend of 6.2p.</p>{" "}<p class="sign">Agnete Holm, Chair</p>{" "}</article>{" "}<section class="chart revenue" data-chart>{" "}<h2>Revenue, £48.2m</h2>{" "}<div class="waffle" style="--cols: 10">{cells(REVENUE).map(c => <i data-key={c.key} style={`--c: ${c.colour}`}></i>)}</div>{" "}<ul class="key">{REVENUE.map(r => <li data-key={r.key} tabindex="0" style={`--c: ${r.colour}`}><b>{r.n}%</b>{r.label}</li>)}</ul>{" "}</section>{" "}<section class="chart emissions" data-chart>{" "}<h2>Emissions, tonnes CO₂e</h2>{" "}<div class="waffle" style="--cols: 9">{" "}{Array.from({ length: 81 }, (_, i) => <i class:list={{ hollow: i >= 62 }} data-key={i < 62 ? 'now' : 'saved'} style="--c: #ffffff"></i>)}{" "}</div>{" "}<ul class="key">{" "}<li data-key="now" tabindex="0" style="--c: #ffffff"><b>1,240</b>this year, a square for 20 t</li>{" "}<li data-key="saved" tabindex="0" class="hollow-key"><b>370</b>fewer than last year, after the lamps went to LED and the tender boat to electric</li>{" "}</ul>{" "}</section>{" "}<div class="mark" aria-hidden="true">{LIGHTHOUSE.flatMap(row => [...row]).map(ch => <i style={ch === '.' ? '' : `--c: ${PAINT[ch]}`}></i>)}</div>{" "}<p class="note">Figures audited by Brede &amp; Lund. The lights are checked by hand, every night, by the people counted here.</p>{" "}<section class="chart staff" data-chart>{" "}<h2>People, 212 of us, one square each</h2>{" "}<div class="waffle" style="--cols: 20">{cells(STAFF).map(c => <i data-key={c.key} style={`--c: ${c.colour}`}></i>)}</div>{" "}<ul class="key">{STAFF.map(r => <li data-key={r.key} tabindex="0" style={`--c: ${r.colour}`}><b>{r.n}</b>{r.label}</li>)}</ul>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
