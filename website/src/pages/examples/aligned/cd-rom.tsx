/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./cd-rom.css"], scripts: ["./cd-rom.client.ts"] });

export default async function CdRom(ctx: Ctx<any>) {
  ctx.use(files);
  const TREE: { label: string; key?: string; depth: number; open?: boolean; media?: string }[] = [
    { label: 'The atmosphere', depth: 0, key: 'disc2' },
    { label: 'Clouds', depth: 0, open: true },
    { label: 'Cumulus', depth: 1, key: 'cumulus' },
    { label: 'Cumulonimbus', depth: 1, key: 'cumulonimbus', media: 'video' },
    { label: 'Stratus', depth: 1, key: 'disc2' },
    { label: 'Cirrus', depth: 1, key: 'disc2' },
    { label: 'Precipitation', depth: 0, open: true },
    { label: 'Hail', depth: 1, key: 'hail' },
    { label: 'Snow', depth: 1, key: 'disc2' },
    { label: 'Electricity', depth: 0, open: true },
    { label: 'Lightning', depth: 1, key: 'lightning', media: 'sound' },
    { label: 'Wind', depth: 0, key: 'disc2' },
    { label: 'Instruments', depth: 0, key: 'disc2' },
    { label: 'Famous storms', depth: 0, key: 'disc2' },
  ];
  return <><AlignedStudy slug="cd-rom" theme="light">{" "}<main class="stage cdr">{" "}<header class="cdr-title">{" "}<span class="cdr-disc" aria-hidden="true"></span>{" "}<span>Meteora 96 - The Multimedia Encyclopedia of Weather</span>{" "}<span class="cdr-winbtns" aria-hidden="true"><i>_</i><i>□</i><i>×</i></span>{" "}</header>{" "}<nav class="cdr-tools" aria-label="Encyclopedia">{" "}<button type="button" class="cdr-btn" data-go="cumulonimbus"><span class="cdr-glyph g-home"></span>Contents</button>{" "}<button type="button" class="cdr-btn" data-back><span class="cdr-glyph g-back"></span>Back</button>{" "}<button type="button" class="cdr-btn" data-go="disc2"><span class="cdr-glyph g-find"></span>Find</button>{" "}<button type="button" class="cdr-btn" data-go="disc2"><span class="cdr-glyph g-atlas"></span>Atlas</button>{" "}<button type="button" class="cdr-btn" data-go="disc2"><span class="cdr-glyph g-time"></span>Timeline</button>{" "}<span class="cdr-logo" aria-hidden="true">Meteora<b>96</b></span>{" "}</nav>{" "}<aside class="cdr-side">{" "}<p class="cdr-side-head">Topics</p>{" "}<ul class="cdr-tree">{" "}{TREE.map(item => (
          <li style={`--d: ${item.depth}`}>{" "}{item.key
              ? <button type="button" data-go={item.key} class:list={['cdr-topic', { disc2: item.key === 'disc2' }]}><span class="cdr-twisty" aria-hidden="true">{item.depth ? '' : '+'}</span>{item.label}{item.media && <span class={`cdr-media m-${item.media}`} aria-label={item.media === 'video' ? 'with video' : 'with sound'} />}</button>
              : <span class="cdr-topic folder"><span class="cdr-twisty" aria-hidden="true">−</span>{item.label}</span>}{" "}</li>
        ))}{" "}</ul>{" "}<p class="cdr-side-foot">4,212 articles<br />38 minutes of video<br />612 sounds</p>{" "}</aside>{" "}<section class="cdr-page" aria-live="polite">{" "}<header class="cdr-band">{" "}<h1 id="title">Cumulonimbus</h1>{" "}<p id="kicker">Clouds, low to high</p>{" "}</header>{" "}<article class="cdr-text" id="text"></article>{" "}<figure class="cdr-video">{" "}<div class="cdr-screen"><canvas id="film" width="80" height="60" aria-label="Video: a thunderstorm grows over the plains" role="img"></canvas></div>{" "}<div class="cdr-controls" data-own-keys>{" "}<button type="button" class="cdr-ctl" id="play" aria-label="Pause"><span class="ico-pause"></span></button>{" "}<button type="button" class="cdr-ctl" id="stop" aria-label="Stop"><span class="ico-stop"></span></button>{" "}<input type="range" id="scrub" min="0" max="240" value="0" aria-label="Position in the video" />{" "}<output id="clock">00:00</output>{" "}</div>{" "}<figcaption>Video: a thunderstorm grows over the plains of Kansas in forty minutes, shown in twenty-four seconds.</figcaption>{" "}</figure>{" "}<div class="cdr-more">{" "}<aside class="cdr-facts" id="facts"></aside>{" "}<p class="cdr-sound"><button type="button" class="cdr-btn small" id="thunder"><span class="cdr-glyph g-sound"></span>Play: thunder, 3 km away</button></p>{" "}</div>{" "}</section>{" "}<footer class="cdr-status"><span id="status">Cumulonimbus</span><span>Disc 1 of 2</span><span>640 × 480, 256 colours</span></footer>{" "}<div class="cdr-dialog" id="dialog" role="alertdialog" aria-labelledby="dialog-text" hidden>{" "}<p class="cdr-dialog-title">Meteora 96</p>{" "}<p id="dialog-text"><span class="cdr-cd" aria-hidden="true"></span>This article is on Disc 2. Please insert Disc 2 and click OK.</p>{" "}<button type="button" class="cdr-btn small" id="ok">OK</button>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
