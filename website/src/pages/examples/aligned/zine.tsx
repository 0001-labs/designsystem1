/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./zine.css"] });

export default async function Zine(ctx: Ctx<any>) {
  ctx.use(files);
  const FACES = ['Impact', 'Didot', 'Courier New', 'Futura', 'Rockwell', 'Bodoni 72', 'American Typewriter', 'Chalkduster', 'Copperplate', 'Times New Roman', 'Marker Felt', 'Herculanum', 'Silom', 'Phosphate', 'Superclarendon', 'Big Caslon', 'Gill Sans', 'Georgia', 'Avenir Next', 'Hoefler Text'];
  const LOOKS = ['paper', 'ink', 'paper', 'grey', 'print', 'paper', 'ink'];
  function ransom(text: string, seed: number, base = 4) {
    return [...text].map((ch, i) => {
      if (ch === ' ') return { space: true };
      const n = (i + 1) * 7 + seed * 13;
      const high = base + (n % 3 === 0 ? 1 : 0);
      const wide = ch === "'" ? 2 : /[MW]/i.test(ch) ? high + 1 : high - (n % 2 === 0 ? 1 : 0);
      return {
        ch: n % 4 === 1 ? ch.toLowerCase() : ch,
        wide,
        high,
        face: FACES[n % FACES.length],
        look: LOOKS[n % LOOKS.length],
        turn: ((n * 37) % 15) - 7,
        italic: n % 6 === 0,
      };
    });
  }
  const TITLE = [ransom('BIRDS', 1), ransom("DON'T", 2), ransom('PAY RENT', 3)];
  const SWAP = ransom('SWAP NOT SHOP', 5, 3);
  return <><AlignedStudy slug="zine" theme="light">{" "}<main class="stage pigeonhole">{" "}<div class="fold" aria-hidden="true"></div>{" "}<p class="hand issue">Pigeon Hole, issue 4. Spring.</p>{" "}<h1 class="ransom title" aria-label="Birds don't pay rent">{" "}{TITLE.map(word => (
        <span class="word" aria-hidden="true">{" "}{word.map(l => l.space
            ? <span class="gap"></span>
            : <span class={`cut ${l.look}`} style={`--w:${l.wide};--h:${l.high};--turn:${l.turn}deg;font-family:"Inter Arrows", '${l.face}',serif;${l.italic ? 'font-style:italic;' : ''}`}>{l.ch}</span>)}{" "}</span>
      ))}{" "}</h1>{" "}<figure class="clip starling">{" "}<img src="/examples/images/birdie-starling.jpg" alt="A starling on a ledge, photocopied to grain" />{" "}<span class="tape tl" aria-hidden="true"></span><span class="tape br" aria-hidden="true"></span>{" "}</figure>{" "}<p class="hand derek">This one lives over the launderette on Mill Street. We call him Derek.</p>{" "}<svg class="scrawl" viewBox="0 0 6 4" aria-hidden="true"><path d="M5.6 0.6 C4.4 0.4 2.6 1 1.4 2.6 M1.4 2.6 L1.5 1.6 M1.4 2.6 L2.4 2.7" /></svg>{" "}<figure class="clip heron">{" "}<img src="/examples/images/birdie-heron.jpg" alt="A heron, cut out in a rough oval" />{" "}</figure>{" "}<p class="hand price">Photocopied at the library. 10p or a swap.</p>{" "}<p class="folio left-folio hand">4</p>{" "}<p class="dymo roof">Who owns the roof?</p>{" "}<div class="typed">{" "}<p>The starlings moved into the roof of the old print works in March, about forty of them, through the gap where the slates came off in the storm.</p>{" "}<p>The developers want the gap fixed by May. The starlings want it left. Nobody asked the starlings, so we did.</p>{" "}<p>They said: chk chk chk wheeee. We are taking that as a no.</p>{" "}</div>{" "}<figure class="clip swallow">{" "}<img src="/examples/images/birdie-swallow.jpg" alt="A swallow on a wire, very high contrast" />{" "}<span class="tape tr" aria-hidden="true"></span>{" "}</figure>{" "}<figure class="clip cranes">{" "}<img src="/examples/images/birdie-jay.jpg" alt="A jay, torn into a strip" />{" "}</figure>{" "}<div class="seen hand">{" "}<p class="seen-title">Seen in March</p>{" "}<ul>{" "}<li class="done">a heron on the bus shelter</li>{" "}<li>two magpies fighting over a crisp packet</li>{" "}<li class="done">a wren <em>inside</em> the post office</li>{" "}</ul>{" "}</div>{" "}<p class="ransom swap" aria-label="Swap not shop">{" "}{SWAP.map(l => l.space
        ? <span class="gap" aria-hidden="true"></span>
        : <span class={`cut ${l.look}`} aria-hidden="true" style={`--w:${l.wide};--h:${l.high};--turn:${l.turn}deg;font-family:"Inter Arrows", '${l.face}',serif;`}>{l.ch}</span>)}{" "}</p>{" "}<p class="hand meet">Next meet: Saturday, 2 pm, back room of the Crown. Bring scissors.</p>{" "}<p class="folio right-folio hand">5</p>{" "}<svg class="toner" aria-hidden="true"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.05" /></filter><rect width="100%" height="100%" filter="url(#grain)" /></svg>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
