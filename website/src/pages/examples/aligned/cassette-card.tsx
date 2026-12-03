/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./cassette-card.css"], scripts: ["./cassette-card.client.ts"] });

export default async function CassetteCard(ctx: Ctx<any>) {
  ctx.use(files);
  const SIDES = [
    ['A', [
      ['Paper Lanterns', 'Drive Slow, Leave Late'],
      ['The Marigold Ferry', 'Saltwater Teeth'],
      ['June Vasquez', 'Everything Is a Kitchen'],
      ['Teenage Weather', 'Sandwiches in the Glovebox'],
      ['Ottoline', 'Taped Off the Radio (sorry)'],
      ['Holloway Kids', 'Indicator Light'],
      ['The Long Weekends', 'Skagen'],
    ]],
    ['B', [
      ['Kestrel Club', 'The Bit Where It Gets Good'],
      ['Barbara & the Dials', 'Ferry Back'],
      ['Static Choir', 'Hum'],
      ['Polly Fax', 'Tuesday Is Fine', 'Wondrous'],
      ['The Glovebox', 'Last Exit for Ice Cream'],
      ['Mona Pell', 'You Can Keep the Jumper'],
      ['Danny (me)', 'don’t laugh'],
    ]],
  ] as const;
  const FRAMES = [
    ['atelier-sofie.jpg', '50% 22%'],
    ['atelier-mikkel.jpg', '50% 20%'],
    ['atelier-sofie.jpg', '46% 30%'],
    ['atelier-anders.jpg', '50% 28%'],
  ];
  return <><AlignedStudy slug="cassette-card" theme="light">{" "}<main class="stage tape">{" "}<div class="cc-desk" id="cc-desk">{" "}<article class="cc-card" aria-label="J-card, unfolded">{" "}<section class="cc-front">{" "}<h1>summer, the long way round</h1>{" "}<p class="cc-for">for Ruth, from Danny, July ’97</p>{" "}<div class="cc-sides">{" "}{SIDES.map(([side, tracks]) => (
            <ol class="cc-side" aria-label={`Side ${side}`}>{" "}<li class="cc-sidehead" aria-hidden="true">side {side}</li>{" "}{tracks.map(([artist, title, crossed]) => (
                <li class="cc-track" data-track>{" "}{crossed && <s>{crossed}</s>} <span class="cc-title">{title}</span> <span class="cc-artist">{artist}</span>{" "}</li>
              ))}{" "}</ol>
          ))}{" "}</div>{" "}</section>{" "}<section class="cc-spine" aria-label="Spine">{" "}<p>summer, the long way round</p><p class="cc-spineend">D → R ’97</p>{" "}</section>{" "}<section class="cc-flap" aria-label="Flap">{" "}<p><span class="cc-print">Noise reduction</span> <i class="cc-box cc-ticked"></i><span class="cc-print">on</span> <i class="cc-box"></i><span class="cc-print">off</span></p>{" "}<p><span class="cc-print">Recorded</span> <span class="cc-pen">12.7.97, off the radio and my brother’s records</span></p>{" "}<p><span class="cc-print">Position</span> <span class="cc-pen">chrome, do NOT tape over</span></p>{" "}</section>{" "}</article>{" "}<figure class="cc-cassette">{" "}<svg viewBox="0 0 25 16" role="img" aria-label="The cassette, side A">{" "}<rect x="0.2" y="0.2" width="24.6" height="15.6" rx="0.8" fill="#2c2b33" />{" "}<rect x="0.2" y="0.2" width="24.6" height="15.6" rx="0.8" fill="none" stroke="#45444e" stroke-width="0.12" />{" "}<rect x="1.4" y="1.2" width="22.2" height="9.8" rx="0.4" fill="#fbfaf4" />{" "}<rect x="1.4" y="8.9" width="22.2" height="0.7" fill="#f0a43a" /><rect x="1.4" y="9.6" width="22.2" height="0.5" fill="#e0443c" />{" "}<path d="M 4 3.4 H 21.6" stroke="#c9d3e6" stroke-width="0.06" />{" "}<text x="2.2" y="3.1" class="cc-labelside">A</text>{" "}<text x="4.2" y="3.05" class="cc-labeltitle">summer, the long way round</text>{" "}<rect x="6.2" y="4.2" width="12.6" height="4.2" rx="2.1" fill="#423f4a" stroke="#1d1c22" stroke-width="0.15" />{" "}<circle cx="9.1" cy="6.3" r="1.9" fill="#4f3322" /><circle cx="15.9" cy="6.3" r="1.25" fill="#4f3322" />{" "}<path d="M 10.6 6.3 H 14.3" stroke="#d9d4ca" stroke-width="0.05" opacity="0.5" />{" "}{[9.1, 15.9].map(cx => (
          <g class="cc-reel" style={`transform-origin: ${cx}px 6.3px`}>{" "}<circle cx={cx} cy="6.3" r="0.85" fill="#f4f2ec" />{" "}<circle cx={cx} cy="6.3" r="0.42" fill="#2c2b33" />{" "}{[0, 60, 120, 180, 240, 300].map(a => <rect x={cx - 0.08} y="5.88" width="0.16" height="0.22" fill="#f4f2ec" transform={`rotate(${a} ${cx} 6.3)`} />)}{" "}</g>
        ))}{" "}<path d="M 5 15.8 L 6.4 12.4 H 18.6 L 20 15.8 Z" fill="#232229" stroke="#45444e" stroke-width="0.1" />{" "}<circle cx="7.9" cy="14.4" r="0.45" fill="#111" /><circle cx="17.1" cy="14.4" r="0.45" fill="#111" />{" "}<rect x="11.6" y="13.9" width="1.8" height="1" rx="0.2" fill="#111" />{" "}{[[1, 1], [24, 1], [1, 15], [24, 15], [12.5, 11.8]].map(([x, y]) => <circle cx={x} cy={y} r="0.32" fill="#77757f" />)}{" "}</svg>{" "}</figure>{" "}<div class="cc-deck" role="group" aria-label="Tape deck">{" "}<button type="button" id="cc-rew" aria-label="Rewind">◀◀</button>{" "}<button type="button" id="cc-play" aria-label="Play" aria-pressed="false">▶</button>{" "}<button type="button" id="cc-stop" aria-label="Stop">■</button>{" "}<button type="button" id="cc-ff" aria-label="Fast forward">▶▶</button>{" "}<output class="cc-counter" id="cc-counter" aria-label="Tape counter">000</output>{" "}<p class="cc-now" id="cc-now" aria-live="polite">Press play.</p>{" "}</div>{" "}<figure class="cc-strip" aria-label="Photo-booth strip, four frames">{" "}{FRAMES.map(([src, at]) => <img src={`/examples/images/${src}`} alt="" style={`object-position: ${at}`} loading="lazy" />)}{" "}<figcaption>4 for £1</figcaption>{" "}</figure>{" "}<p class="cc-ticket" aria-label="Ticket stub">{" "}<span class="cc-tk-place">Palace Pier, Brighton</span>{" "}<span class="cc-tk-what">Admit one to the Pier</span>{" "}<span class="cc-tk-date">Sat 12 Jul 1997</span>{" "}<span class="cc-tk-no">No 004419</span>{" "}</p>{" "}<svg class="cc-biro" viewBox="0 0 22 2" aria-hidden="true">{" "}<path d="M 0.4 1 L 1.6 0.72 L 1.6 1.28 Z" fill="#2c2b33" />{" "}<rect x="1.6" y="0.6" width="2" height="0.8" fill="#d8dbe2" />{" "}<rect x="3.6" y="0.45" width="13.4" height="1.1" rx="0.12" fill="rgb(235 240 248 / 0.75)" stroke="#aeb6c6" stroke-width="0.05" />{" "}<rect x="3.8" y="0.86" width="13" height="0.28" fill="#1d3fae" />{" "}<rect x="3.6" y="0.45" width="13.4" height="0.3" fill="rgb(255 255 255 / 0.6)" />{" "}<rect x="16.4" y="0.4" width="4.6" height="1.2" rx="0.2" fill="#1d3fae" />{" "}<rect x="17" y="1.45" width="3.4" height="0.32" rx="0.1" fill="#1d3fae" />{" "}<rect x="21" y="0.6" width="0.5" height="0.8" rx="0.15" fill="#14307f" />{" "}</svg>{" "}<p class="cc-note">{" "}Ruth, side B gets good after the third song, I promise. If the car eats it, wind it back with a pencil. The last one is me, you are not allowed to laugh. Or tell Mona. D.{" "}</p>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
