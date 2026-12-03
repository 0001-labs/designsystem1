/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type Kind = 'IC' | 'RE' | 'R';
type Train = { no: number; kind: Kind; dep: string; from?: number; to?: number; notes?: string[] };
type Row = { name: string; kind: 'arr' | 'dep'; station: number; mark?: string; major?: boolean; first?: boolean };

const files = assets(import.meta.url, { styles: ["./timetable.css"], scripts: ["./timetable.client.ts"] });

export default async function Timetable(ctx: Ctx<any>) {
  ctx.use(files);
  const STATIONS: { name: string; at: number; stops: Kind[]; mark?: string; arr?: boolean; major?: boolean; dwell?: number }[] = [
    { name: 'Portwick Central', at: 0, stops: ['IC', 'RE', 'R'], major: true },
    { name: 'Portwick Docks', at: 4, stops: ['R'] },
    { name: 'Crane Lane', at: 7, stops: ['R'], mark: 'x' },
    { name: 'Halden Road', at: 10, stops: ['RE', 'R'] },
    { name: 'Marrow Green', at: 14, stops: ['R'] },
    { name: 'Fennick', at: 19, stops: ['RE', 'R'] },
    { name: 'Fennick Junction', at: 23, stops: ['IC', 'RE', 'R'], arr: true, major: true, dwell: 2 },
    { name: 'Stowe-on-Wend', at: 31, stops: ['RE', 'R'] },
    { name: 'Kilby', at: 36, stops: ['R'], mark: 'x' },
    { name: 'Brackenridge', at: 41, stops: ['R'] },
    { name: 'Ravensby', at: 47, stops: ['RE', 'R'] },
    { name: 'Skelmoor', at: 55, stops: ['IC', 'RE', 'R'], arr: true, major: true, dwell: 3 },
    { name: 'Thornwick', at: 64, stops: ['RE', 'R'] },
    { name: 'Low Ashby', at: 69, stops: ['R'], mark: 'x' },
    { name: 'Ashby Fell', at: 75, stops: ['IC', 'RE', 'R'], major: true },
  ];
  const PACE: Record<Kind, number> = { IC: 0.78, RE: 0.9, R: 1 };
  const TRAINS: Train[] = [
    { no: 3101, kind: 'R', dep: '05.12', notes: ['a'] },
    { no: 3203, kind: 'R', dep: '05.40', from: 6 },
    { no: 2301, kind: 'RE', dep: '05.48' },
    { no: 1401, kind: 'IC', dep: '06.15', notes: ['R', 'cup'] },
    { no: 3103, kind: 'R', dep: '06.22', to: 11 },
    { no: 2303, kind: 'RE', dep: '06.44', notes: ['bike'] },
    { no: 3105, kind: 'R', dep: '07.02' },
    { no: 1403, kind: 'IC', dep: '07.15', notes: ['R', 'cup'] },
    { no: 2305, kind: 'RE', dep: '07.32', notes: ['b'] },
    { no: 3107, kind: 'R', dep: '07.50', to: 11 },
    { no: 1405, kind: 'IC', dep: '08.15', notes: ['cup'] },
    { no: 3109, kind: 'R', dep: '08.22' },
    { no: 2307, kind: 'RE', dep: '08.44', notes: ['bike'] },
    { no: 3111, kind: 'R', dep: '09.22', notes: ['a'] },
    { no: 1407, kind: 'IC', dep: '09.15', notes: ['R', 'cup'] },
    { no: 2309, kind: 'RE', dep: '09.44' },
    { no: 3113, kind: 'R', dep: '10.22' },
    { no: 1409, kind: 'IC', dep: '10.15', notes: ['cup'] },
    { no: 2311, kind: 'RE', dep: '10.44', notes: ['bike', 'b'] },
    { no: 3115, kind: 'R', dep: '11.22' },
    { no: 1411, kind: 'IC', dep: '11.15', notes: ['R', 'cup'] },
    { no: 2313, kind: 'RE', dep: '11.44' },
  ].sort((a, b) => a.dep.localeCompare(b.dep));
  const minutes = (hhmm: string) => { const [h, m] = hhmm.split('.').map(Number); return h * 60 + m; };
  const clock = (time: number) => { const t = Math.round(time); return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`; };
  const ROWS: Row[] = STATIONS.flatMap((s, i) => s.arr
    ? [{ name: s.name, kind: 'arr' as const, station: i, mark: s.mark, major: s.major, first: true }, { name: '', kind: 'dep' as const, station: i, major: s.major }]
    : [{ name: s.name, kind: i === STATIONS.length - 1 ? 'arr' as const : 'dep' as const, station: i, mark: s.mark, major: s.major, first: true }]);
  function cell(train: Train, row: Row) {
    const from = train.from ?? 0;
    const to = train.to ?? STATIONS.length - 1;
    const s = STATIONS[row.station];
    if (row.station < from || row.station > to) return { text: '', kind: 'none' };
    if (row.station === from && row.kind === 'arr' && s.arr) return { text: '', kind: 'none' };
    if (row.station === to && row.kind === 'dep' && s.arr) return { text: '', kind: 'none' };
    if (!s.stops.includes(train.kind) && row.station !== from) return { text: '|', kind: 'pass' };
    const origin = minutes(train.dep) - STATIONS[from].at * PACE[train.kind];
    const earlier = STATIONS.slice(from, row.station).filter(x => x.stops.includes(train.kind)).length;
    const waits = STATIONS.slice(from, row.station).reduce((sum, x) => sum + (x.dwell && x.stops.includes(train.kind) ? x.dwell : 0), 0);
    const base = origin + s.at * PACE[train.kind] + earlier * (train.kind === 'IC' ? 0 : 0.5) + waits;
    const t = row.kind === 'dep' && s.arr && row.station !== from ? base + (s.dwell ?? 1) : base;
    return { text: clock(t), kind: row.station === from || row.station === to ? 'end' : 'stop' };
  }
  const NOTE_TEXT: Record<string, string> = {
    a: 'Not on public holidays',
    b: 'Waits at Fennick Junction for the train from Orsby',
    R: 'Seats must be reserved',
  };
  return <><AlignedStudy slug="timetable" theme="light">{" "}<main class="stage timetable">{" "}<header class="livery">{" "}<p class="mark" aria-hidden="true"><i></i><i></i></p>{" "}<p class="railway">Northmarch Railways</p>{" "}<h1>Portwick <span>to</span> Skelmoor <span>and</span> Ashby Fell</h1>{" "}<p class="table-no"><span>Table</span> 47</p>{" "}</header>{" "}<p class="validity">Mondays to Fridays, from 14 December 2026 to 12 June 2027. Times in bold: trains that run through to Ashby Fell.</p>{" "}<div class="sheet" id="sheet" role="table" aria-label="Train times, Portwick to Ashby Fell">{" "}<div class="r head" role="row">{" "}<span class="st" role="columnheader">Train</span>{" "}{TRAINS.map((t, i) => <span class:list={['c', t.kind]} data-i={i} role="columnheader">{t.no}</span>)}{" "}</div>{" "}<div class="r kinds" role="row">{" "}<span class="st" role="cell"></span>{" "}{TRAINS.map((t, i) => <span class:list={['c', 'kind', t.kind]} data-i={i} role="cell">{t.kind}</span>)}{" "}</div>{" "}<div class="r notes" role="row">{" "}<span class="st" role="cell">Notes</span>{" "}{TRAINS.map((t, i) => (
          <span class="c" data-i={i} role="cell">{" "}{(t.notes ?? []).map(n => n === 'cup'
              ? <svg viewBox="0 0 10 10" aria-label="Café car"><path d="M 2 3 h 5 v 3 a 2.5 2.5 0 0 1 -5 0 Z M 7 4 h 1 a 1 1 0 0 1 0 2 h -1" fill="none" stroke="currentColor" stroke-width="0.9" /></svg>
              : n === 'bike' ? <svg viewBox="0 0 10 10" aria-label="Bicycles carried"><circle cx="2.5" cy="6.5" r="1.8" fill="none" stroke="currentColor" stroke-width="0.8" /><circle cx="7.5" cy="6.5" r="1.8" fill="none" stroke="currentColor" stroke-width="0.8" /><path d="M 2.5 6.5 L 4.5 3.5 L 7.5 6.5 M 4.5 3.5 h 2 M 4 2.5 h 1.5" fill="none" stroke="currentColor" stroke-width="0.8" /></svg>
              : <b>{n}</b>)}{" "}</span>
        ))}{" "}</div>{" "}{ROWS.map((row, ri) => (
        <div class:list={['r', 'time', { major: row.major, first: row.first, last: ri === ROWS.length - 1 }]} role="row">{" "}<span class="st" role="rowheader">{" "}<i class="line" aria-hidden="true"></i>{" "}<span class="name">{row.name}</span>{" "}{row.mark && <sup>{row.mark}</sup>}{" "}<em>{row.kind === 'arr' ? 'arr' : row.station === 0 || (row.name === '' ) ? 'dep' : ''}</em>{" "}</span>{" "}{TRAINS.map((t, i) => {
            const c = cell(t, row);
            const through = (t.to ?? STATIONS.length - 1) === STATIONS.length - 1;
            return <span class:list={['c', c.kind, { through }]} data-i={i} role="cell">{c.text}</span>;
          })}{" "}</div>
      ))}{" "}</div>{" "}<section class="footnotes" aria-label="Notes">{" "}<dl>{" "}<div><dt>a</dt><dd>{NOTE_TEXT.a}</dd></div>{" "}<div><dt>b</dt><dd>{NOTE_TEXT.b}</dd></div>{" "}<div><dt>R</dt><dd>{NOTE_TEXT.R}</dd></div>{" "}<div><dt>x</dt><dd>Stops on request: tell the conductor</dd></div>{" "}<div><dt>|</dt><dd>Passes without stopping</dd></div>{" "}</dl>{" "}<dl>{" "}<div><dt class="k IC">IC</dt><dd>Intercity, reserved seats in first class</dd></div>{" "}<div><dt class="k RE">RE</dt><dd>Regional express</dd></div>{" "}<div><dt class="k R">R</dt><dd>Regional, all stations</dd></div>{" "}<div><dt><svg viewBox="0 0 10 10" aria-label="Café car"><path d="M 2 3 h 5 v 3 a 2.5 2.5 0 0 1 -5 0 Z M 7 4 h 1 a 1 1 0 0 1 0 2 h -1" fill="none" stroke="currentColor" stroke-width="0.9" /></svg></dt><dd>Café car, Portwick to Skelmoor</dd></div>{" "}</dl>{" "}</section>{" "}<section class="connections" aria-labelledby="connections-title">{" "}<h2 id="connections-title">Connections</h2>{" "}<dl>{" "}<div><dt>Fennick Junction</dt><dd>Wend Valley line to Orsby at 18 minutes past each hour, 06.18 to 22.18</dd></div>{" "}<div><dt>Skelmoor</dt><dd>Buses 40 and 41 to the Moor villages from the station forecourt</dd></div>{" "}<div><dt>Ashby Fell</dt><dd>Ferry to Tarn Isle from the pier at 08.30, 11.30, 14.30 and 17.30, May to September</dd></div>{" "}</dl>{" "}</section>{" "}<p class="imprint">Northmarch Railways, Timetable Office, Station Square, Portwick. Printed on recycled paper. 1.40</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
