/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./almanac.css"] });

export default async function Almanac(ctx: Ctx<any>) {
  ctx.use(files);
  const YEAR = 2026;
  const MONTH = 10;
  const DAYS = 30;
  const SYNODIC = 29.530588853;
  const LAT = 52.6;
  const LON = 0.2;
  const rad = Math.PI / 180;
  const WEEK = ['Su', 'M', 'Tu', 'W', 'Th', 'F', 'Sa'];
  const NOTES: Record<number, string> = {
    1: 'All Saints',
    2: 'All Souls',
    5: 'Gunpowder Plot, bonfires on the green',
    8: 'Remembrance Sunday',
    11: 'Martinmas, rents and hiring fairs due',
    13: 'Leaves mostly down from the oaks',
    17: 'Leonids, look north-east after midnight',
    18: 'Pleiades due south at midnight',
    22: 'Stir-up Sunday. Sun enters Sagittarius',
    23: 'St Clement; days 1h 10m shorter',
    25: 'St Catherine, Cattern cakes',
    29: 'Advent Sunday',
    30: 'St Andrew. Lay the hedges now',
  };
  const two = (n: number) => String(n).padStart(2, '0');
  const clock = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m === 60 ? `${h + 1} 00` : `${h} ${two(m)}`;
  };
  const ageOf = (date: Date) => {
    const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5;
    return ((days % SYNODIC) + SYNODIC) % SYNODIC;
  };
  const sun = (dayOfYear: number) => {
    const decl = -23.44 * Math.cos(rad * (360 / 365) * (dayOfYear + 10));
    const b = rad * (360 / 365) * (dayOfYear - 81);
    const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
    const cosH = (Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * Math.sin(decl * rad)) / (Math.cos(LAT * rad) * Math.cos(decl * rad));
    const half = Math.acos(cosH) / rad / 15;
    const noon = 12 - LON / 15 - eot / 60;
    return { rise: noon - half, set: noon + half };
  };
  const moonPath = (age: number) => {
    const phase = age / SYNODIC;
    const r = 0.4;
    const cx = 0.5;
    const cy = 0.5;
    const k = Math.cos(2 * Math.PI * phase);
    const rx = Math.abs(k) * r;
    const waxing = phase < 0.5;
    const outer = waxing ? 1 : 0;
    const sweep = k > 0 ? 1 - outer : outer;
    return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outer} ${cx} ${cy + r} A ${rx.toFixed(3)} ${r} 0 0 ${sweep} ${cx} ${cy - r} Z`;
  };
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = i + 1;
    const date = new Date(Date.UTC(YEAR, MONTH, d, 12));
    const doy = Math.round((date.getTime() - Date.UTC(YEAR, 0, 0)) / 864e5);
    const age = ageOf(date);
    const { rise, set } = sun(doy);
    const morn = (2.1 + 0.8417 * i) % 12.42;
    const evening = morn + 12.42;
    const height = 12 + 3.1 * Math.cos((4 * Math.PI * (age - 1.5)) / SYNODIC);
    return { d, week: WEEK[date.getUTCDay()], sunday: date.getUTCDay() === 0, age, rise: clock(rise), set: clock(set - 12), morn: clock(morn), eve: clock(evening > 24 ? evening - 24 : evening - 12), height, squares: Math.round(height / 2), note: NOTES[d] ?? '' };
  });
  const QUARTERS = [
    { name: 'New Moon', at: 0 },
    { name: 'First Quarter', at: SYNODIC / 4 },
    { name: 'Full Moon', at: SYNODIC / 2 },
    { name: 'Last Quarter', at: (3 * SYNODIC) / 4 },
  ].map(q => {
    let best = days[0];
    let dist = Infinity;
    for (const day of days) {
      const diff = Math.min(Math.abs(day.age - q.at), SYNODIC - Math.abs(day.age - q.at));
      if (diff < dist) { dist = diff; best = day; }
    }
    return { ...q, day: best };
  }).sort((a, b) => a.day.d - b.day.d);
  const newMoon = QUARTERS.find(q => q.name === 'New Moon')!.day.d;
  const fullMoon = QUARTERS.find(q => q.name === 'Full Moon')!.day.d;
  const near = (d: number, m: number) => Math.abs(d - m) <= 1;
  const fishing = days.filter(day => near(day.d, newMoon) || near(day.d, fullMoon)).map(day => day.d);
  const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
  const maxSquares = Math.max(...days.map(d => d.squares));
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const p = (r: number, da = 0) => `${(50 + r * Math.cos(a + da)).toFixed(2)} ${(50 + r * Math.sin(a + da)).toFixed(2)}`;
    return i % 2
      ? `M ${p(30, -0.09)} Q ${p(38, 0.1)} ${p(42, -0.03)} Q ${p(45, -0.1)} ${p(48)} Q ${p(40, 0.12)} ${p(30, 0.09)} Z`
      : `M ${p(30, -0.1)} L ${p(49)} L ${p(30, 0.1)} Z`;
  }).join(' ');
  return <><AlignedStudy slug="almanac" theme="light">{" "}<main class="stage almanac">{" "}<svg class="woodcut sun" viewBox="0 0 100 100" aria-hidden="true">{" "}<defs>{" "}<pattern id="hatch" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">{" "}<line x1="0" y1="0" x2="0" y2="2.4" stroke="currentColor" stroke-width="0.9" />{" "}</pattern>{" "}<pattern id="hatch-fine" width="1.8" height="1.8" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">{" "}<line x1="0" y1="0" x2="0" y2="1.8" stroke="currentColor" stroke-width="0.6" />{" "}</pattern>{" "}</defs>{" "}<path d={rays} fill="currentColor" />{" "}<circle cx="50" cy="50" r="27" fill="var(--paper)" stroke="currentColor" stroke-width="2" />{" "}<circle cx="50" cy="50" r="23" fill="url(#hatch-fine)" />{" "}<circle cx="50" cy="50" r="17" fill="var(--paper)" />{" "}<path d="M 40 45 q 3 -3 6 0 M 54 45 q 3 -3 6 0" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" />{" "}<path d="M 50 47 q -2 6 0 8" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" />{" "}<path d="M 43 59 q 7 6 14 0" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" />{" "}</svg>{" "}<header class="masthead">{" "}<h1>The Hollowmere Almanack</h1>{" "}<p>For the Year of our Lord 2026, being the second after Leap Year, calculated for the Meridian of Hollowmere Bar, Lat. 52° 36′ North. Price Fourpence.</p>{" "}</header>{" "}<svg class="woodcut moon" viewBox="0 0 100 100" aria-hidden="true">{" "}<circle cx="54" cy="50" r="40" fill="url(#hatch)" />{" "}<path d="M 54 10 A 40 40 0 1 1 54 90 A 30 40 0 1 0 54 10 Z" fill="currentColor" />{" "}<path d="M 40 22 A 30 40 0 0 0 40 78" stroke="var(--paper)" stroke-width="1" fill="none" />{" "}<circle cx="36" cy="40" r="2" fill="currentColor" />{" "}<path d="M 26 60 q 6 4 12 0" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" />{" "}<path d="M 12 16 l 1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 Z M 20 84 l 1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1 Z M 6 50 l 1 2.5 2.5 1 -2.5 1 -1 2.5 -1 -2.5 -2.5 -1 2.5 -1 Z" fill="currentColor" />{" "}</svg>{" "}<section class="month" aria-labelledby="month-title">{" "}<h2 id="month-title"><span class="big">November</span> <span>the Eleventh Month, hath XXX Days</span></h2>{" "}<table>{" "}<thead>{" "}<tr>{" "}<th class="n">Day</th><th class="w">Wk</th><th class="note">Calendar and remarkable days</th>{" "}<th class="t">Sun rises</th><th class="t">Sun sets</th><th class="glyph">Moon</th><th class="age">Age</th>{" "}<th class="t">H. w. morn</th><th class="t">H. w. even</th>{" "}</tr>{" "}</thead>{" "}<tbody>{" "}{days.map(day => (
            <tr class:list={{ sunday: day.sunday }}>{" "}<td class="n">{day.d}</td>{" "}<td class="w">{day.week}</td>{" "}<td class="note">{day.note}</td>{" "}<td class="t">{day.rise}</td>{" "}<td class="t">{day.set}</td>{" "}<td class="glyph"><svg viewBox="0 0 1 1" aria-label={`Moon ${Math.round(day.age)} days old`}><circle cx="0.5" cy="0.5" r="0.4" fill="var(--ink)" /><path d={moonPath(day.age)} fill="var(--paper)" /><circle cx="0.5" cy="0.5" r="0.4" fill="none" stroke="var(--ink)" stroke-width="0.05" /></svg></td>{" "}<td class="age">{Math.round(day.age)}</td>{" "}<td class="t">{day.morn}</td>{" "}<td class="t">{day.eve}</td>{" "}</tr>
          ))}{" "}</tbody>{" "}</table>{" "}</section>{" "}<section class="quarters" aria-labelledby="quarters-title">{" "}<h2 id="quarters-title">The Moon’s Changes</h2>{" "}<ol>{" "}{QUARTERS.map(q => (
          <li>{" "}<svg viewBox="0 0 1 1" aria-hidden="true"><circle cx="0.5" cy="0.5" r="0.4" fill="var(--ink)" /><path d={moonPath(q.day.age)} fill="var(--paper)" /><circle cx="0.5" cy="0.5" r="0.4" fill="none" stroke="var(--ink)" stroke-width="0.03" /></svg>{" "}<b>{q.name}</b>{" "}<span>the {ordinal(q.day.d)}</span>{" "}</li>
        ))}{" "}</ol>{" "}</section>{" "}<section class="tides" aria-labelledby="tides-title">{" "}<h2 id="tides-title">Heights of the Morning Tide at the Bar</h2>{" "}<p class="key">Each square two feet of water. Springs follow the new and full moon by a day or two.</p>{" "}<div class="bars" style={`--rows: ${maxSquares}`} role="img" aria-label="Morning tide heights for each day of November, from about eight to sixteen feet">{" "}{days.map(day => (
          <div class="bar" title={`${day.d} November, ${day.height.toFixed(1)} feet`}>{" "}{Array.from({ length: day.squares }, () => <i></i>)}{" "}</div>
        ))}{" "}</div>{" "}<div class="axis" aria-hidden="true">{" "}{days.map(day => <span>{day.d % 5 === 0 || day.d === 1 ? day.d : ''}</span>)}{" "}</div>{" "}</section>{" "}<section class="days" aria-labelledby="days-title">{" "}<h2 id="days-title">Days Most Propitious</h2>{" "}<dl>{" "}<dt>Sow under glass</dt><dd>Broad beans and sweet peas while the Moon waxeth, the {ordinal(newMoon + 2)} to the {ordinal(fullMoon - 1)}.</dd>{" "}<dt>Plant out</dt><dd>Garlic and shallots before the {ordinal(newMoon)}, if the ground be open.</dd>{" "}<dt>Fish the estuary</dt><dd>The {fishing.map(ordinal).join(', ')}; on the young flood, an hour before high water.</dd>{" "}</dl>{" "}</section>{" "}<section class="lore" aria-labelledby="lore-title">{" "}<h2 id="lore-title">Weather Wisdom</h2>{" "}<blockquote>If there’s ice in November that will bear a duck, there’ll be nothing after but sludge and muck.</blockquote>{" "}<blockquote>Onion skins very thin, mild winter coming in; onion skins thick and tough, coming winter cold and rough.</blockquote>{" "}<blockquote>When the wind is in the east, ’tis neither good for man nor beast.</blockquote>{" "}<p class="farmer">Lift parsnips after the first sharp frost, for it sweetens them. Rake the oak leaves into a wire pen; in two years they make the best mould for seed.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
