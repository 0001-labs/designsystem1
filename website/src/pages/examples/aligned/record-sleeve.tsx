/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./record-sleeve.css"], scripts: ["./record-sleeve.client.ts"] });

export default async function RecordSleeve(ctx: Ctx<any>) {
  ctx.use(files);
  const SIDES = [
    { side: 'Side one', tracks: [['Tenor Weather', '7:42'], ['Low Pressure over Aarhus', '5:18'], ['Mrs. Okonjo’s Umbrella', '6:05']] },
    { side: 'Side two', tracks: [['Squall Line', '8:11'], ['A Ballad for the Foghorn', '6:37'], ['Isobar Blues', '4:56']] },
  ];
  const PLAYERS = [
    ['Kwame Osei Dalgaard', 'tenor saxophone'],
    ['Lis Haugaard', 'trumpet'],
    ['Benny Roche', 'piano'],
    ['Sam Okafor', 'bass'],
    ['Teddy Vinter', 'drums'],
  ];
  return <><AlignedStudy slug="record-sleeve" theme="light">{" "}<main class="stage sleeve">{" "}<svg class="filters" aria-hidden="true" width="0" height="0">{" "}<filter id="duotone" color-interpolation-filters="sRGB">{" "}<feColorMatrix type="matrix" values="0.30 0.59 0.11 0 0  0.30 0.59 0.11 0 0  0.30 0.59 0.11 0 0  0 0 0 1 0" />{" "}<feComponentTransfer>{" "}<feFuncR type="table" tableValues="0.09 0.12 0.95" />{" "}<feFuncG type="table" tableValues="0.13 0.17 0.71" />{" "}<feFuncB type="table" tableValues="0.50 0.55 0.04" />{" "}</feComponentTransfer>{" "}</filter>{" "}</svg>{" "}<div class="record" id="record" aria-hidden="true"><i></i></div>{" "}<section class="cover" id="cover" aria-label="Front cover">{" "}<figure class="photo"><img src="/examples/images/atelier-anders.jpg" alt="Kwame Osei Dalgaard, photographed in the studio" /></figure>{" "}<div class="strip">{" "}<p class="label">Meridian</p>{" "}<p class="stereo">Stereo</p>{" "}<p class="cat">MLP 4417</p>{" "}</div>{" "}<div class="dot" aria-hidden="true"></div>{" "}<h1 class="title"><span class="t1">Tenor</span><span class="t2">Weather</span></h1>{" "}<p class="artist">The Osei Dalgaard Quintet</p>{" "}</section>{" "}<section class="back" aria-label="Back cover">{" "}<header>{" "}<p class="label">Meridian <span>MLP 4417, stereo</span></p>{" "}<h2>Tenor Weather</h2>{" "}<p class="artist">The Osei Dalgaard Quintet</p>{" "}</header>{" "}<div class="tracks">{" "}{SIDES.map(s => (
          <div>{" "}<h3>{s.side}</h3>{" "}<ol>{s.tracks.map(([name, time]) => <li><span>{name}</span><time>{time}</time></li>)}</ol>{" "}</div>
        ))}{" "}</div>{" "}<div class="notes">{" "}<p>When Kwame Osei Dalgaard first walked into Kastrup Sound he was carrying his horn in a laundry bag and complaining about the wind off the Øresund. Two winters later the wind has become the record. Every title here is a forecast, and every solo sounds like somebody reading one aloud while the window rattles.</p>{" "}<p>Listen to the title piece for the way Roche leaves the piano open under the tenor, a whole bar of grey sky before Okafor walks in. On “Squall Line” Haugaard’s trumpet arrives late and soaked, and Vinter plays the brushes as if they were rain on a tin roof. The ballad was taken in one pass at four in the morning; nobody wanted to try it again.</p>{" "}<p class="sign">Erik Holm, Jazz Bladet</p>{" "}</div>{" "}<dl class="players">{" "}{PLAYERS.map(([name, instrument]) => <div><dt>{name}</dt><dd>{instrument}</dd></div>)}{" "}</dl>{" "}<p class="credits">Recorded 11 and 12 March 1963 at Kastrup Sound, Copenhagen. Engineer Poul Brink. Cover photograph Ib Steen. This is a stereophonic record; it may be played on monophonic equipment with a modern lightweight pickup.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
