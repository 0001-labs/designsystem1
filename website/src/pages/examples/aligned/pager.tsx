/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets, defineVars } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./pager.css"], scripts: ["./pager.client.ts"] });

export default async function Pager(ctx: Ctx<any>) {
  ctx.use(files);
  const MESSAGES = [
    { time: '04:12', text: 'FOG SINCE 0300. HORN ON. ALL WELL', plain: 'Fog since 0300. Horn on. All well' },
    { time: '06:40', text: 'SUPPLY BOAT LATE. COFFEE GONE. SEND HELP', plain: 'Supply boat late. Coffee gone. Send help' },
    { time: '09:15', text: 'GULL IN LAMP ROOM AGAIN. HE STAYS', plain: 'Gull in lamp room again. He stays' },
    { time: '11:02', text: 'SAW A WHALE 2NM W. WAVED. IT DID NOT', plain: 'Saw a whale 2nm W. Waved. It did not' },
    { time: '13:30', text: 'LENS POLISHED. 1,240 TURNS SINCE DUSK', plain: 'Lens polished. 1,240 turns since dusk' },
    { time: '16:55', text: 'WIND SW 8 RISING. CANDLES IN DRAWER 2', plain: 'Wind SW 8 rising. Candles in drawer 2' },
    { time: '19:20', text: 'LAMP LIT. 1 FLASH EVERY 10 SEC', plain: 'Lamp lit. 1 flash every 10 sec' },
    { time: '22:47', text: '143', note: 'I love you: one letter, four letters, three.' },
    { time: '23:58', text: '07734', note: 'Turn the pager over: hello.' },
  ];
  return <><AlignedStudy slug="pager" theme="light">{" "}<main class="stage pager" id="pager-stage">{" "}<div class="pager-beam" aria-hidden="true"></div>{" "}<div class="pager-device" id="device" tabindex="0" data-own-keys role="group" aria-label="Pager; left and right arrow keys move between messages" aria-describedby="lcd-text">{" "}<svg class="pager-pcb" id="pcb" aria-hidden="true"></svg>{" "}<div class="pager-shell" aria-hidden="true"></div>{" "}<p class="pager-brand" aria-hidden="true">Wavetone <b>7</b><span>alpha</span></p>{" "}<span class="pager-led" id="led" aria-hidden="true"></span>{" "}<div class="pager-window">{" "}<svg class="pager-lcd" id="lcd" aria-hidden="true"></svg>{" "}<p class="pager-sr" id="lcd-text" aria-live="polite"></p>{" "}</div>{" "}<div class="pager-keys">{" "}<button type="button" id="key-prev" aria-label="Previous message"><svg viewBox="0 0 2 2" aria-hidden="true"><path d="M1.3 0.5 L0.6 1 L1.3 1.5 Z" /></svg></button>{" "}<button type="button" id="key-read" class="pager-read">Read</button>{" "}<button type="button" id="key-next" aria-label="Next message"><svg viewBox="0 0 2 2" aria-hidden="true"><path d="M0.7 0.5 L1.4 1 L0.7 1.5 Z" /></svg></button>{" "}</div>{" "}<span class="pager-clip" aria-hidden="true"></span>{" "}</div>{" "}<p class="pager-how" id="how">Arrow keys page through the night, or press Read.</p>{" "}<section class="pager-log" aria-labelledby="log-title">{" "}<h1 id="log-title">Skerry Light, all night</h1>{" "}<p class="pager-to">Pages to 0147 293 118, newest last</p>{" "}<ol id="log">{" "}{MESSAGES.map((message, index) => (
          <li>{" "}<button type="button" data-index={index}>{" "}<time>{message.time}</time>{" "}<span class="pager-line">{message.plain ?? message.text}</span>{" "}{message.note && <span class="pager-note">{message.note}</span>}{" "}</button>{" "}</li>
        ))}{" "}</ol>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}<script set:html={defineVars({ MESSAGES }, "\n  window.__pagerMessages = MESSAGES;\n")} />{" "}</>;
}
