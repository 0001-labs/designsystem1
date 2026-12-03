/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./festival-lineup.css"], scripts: ["./festival-lineup.client.ts"] });

export default async function FestivalLineup(ctx: Ctx<any>) {
  ctx.use(files);
  const DAYS = [
    {
      day: 'Friday', date: '18 June',
      head: 'The Velvet Allotment',
      second: ['Moth Choir', 'Paprika Cartel'],
      third: ['Grandma’s Jet Ski', 'Low Tide Orchestra', 'Kids on Hay', 'Mild Peril'],
      fourth: ['Dry Stone Wall', 'Sorry Aunt Linda', 'The Last Bus', 'DJ Factor 50', 'Eel Thunder'],
    },
    {
      day: 'Saturday', date: '19 June',
      head: 'Saint Disco',
      second: ['Ultraviolet Sheep', 'Concrete Lilies'],
      third: ['Big Weather', 'Tractor Beam', 'Marmalade Riot', 'The Hedgerows'],
      fourth: ['Pony Club Noir', 'Wasp Season', 'Glasshouse Choir', 'Wet Paint', 'Uncle Fax'],
    },
    {
      day: 'Sunday', date: '20 June',
      head: 'Golden Hour',
      second: ['The Long Grass', 'Hay Fever'],
      third: ['Picnic Riot', 'Midges', 'Bramble & Son', 'Second Cousins'],
      fourth: ['Lost Wellington', 'The Cream Teas', 'Hosepipe Ban', 'Morris Code', 'Last Orders'],
    },
  ];
  return <><AlignedStudy slug="festival-lineup" theme="light">{" "}<main class="stage fl">{" "}<svg class="fl-burst" id="burst" aria-hidden="true"></svg>{" "}<h1 class="fl-name">Haylight</h1>{" "}<p class="fl-when"><b>18 to 20 June 2027</b> Ferrow Valley, three days in the long grass</p>{" "}<div class="fl-days">{" "}{DAYS.map(d => (
        <section class="fl-day" aria-label={`${d.day} ${d.date}`}>{" "}<h2><span>{d.day}</span> {d.date}</h2>{" "}<p class="fl-stage"><span>The Big Barn</span></p>{" "}<p class="fl-head">{d.head}</p>{" "}<ul class="fl-second">{d.second.map(n => <li>{n}</li>)}</ul>{" "}<p class="fl-stage"><span>The Orchard</span></p>{" "}<ul class="fl-third">{d.third.map(n => <li>{n}</li>)}</ul>{" "}<p class="fl-stage"><span>Duckpond Tent</span></p>{" "}<ul class="fl-fourth">{d.fourth.map(n => <li>{n}</li>)}</ul>{" "}</section>
      ))}{" "}</div>{" "}<p class="fl-small">Weekend £165, camping opens Thursday at noon. No glass in the arena. Dogs on leads; the sheep have right of way.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
