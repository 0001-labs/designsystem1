/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./FontCatalog.client.ts"], scoped: './FontCatalog.scoped.css' });

export default async function FontCatalog(ctx: Ctx<any>) {
  ctx.use(files);
  const systemFonts = [
    { name: 'Regular', face: 'regular', detail: 'Body text' },
    { name: 'Medium', face: 'medium', detail: 'Headings' },
    { name: 'Compressed', face: 'compressed', detail: 'Condensed labels' },
    { name: 'Canon', face: 'canon', detail: 'Serif' },
    { name: 'Iosevka Extended', face: 'mono', detail: 'Monospaced code' },
    { name: '日本語', face: 'regular-jp', detail: 'Japanese' },
    { name: '简体中文', face: 'regular-zh-hans', detail: 'Simplified Chinese' },
    { name: '繁體中文', face: 'regular-zh-hant', detail: 'Traditional Chinese' },
    { name: 'Olivetti Dot', face: 'dot', detail: 'Figures' },
  ];
  return ctx.scope(files.cid, <><div class="font-catalog not-content" data-ds-not-prose data-ds-surface>{" "}<p class="intro">Letterforms, from a matrix of dots to the rhythm of a hand.</p>{" "}<nav class="font-index" aria-label="Typefaces">{" "}<a href="#olivetti-dot">Olivetti Dot</a>{" "}<a href="#supernatural">Supernatural</a>{" "}<a href="#system-fonts">System fonts</a>{" "}</nav>{" "}<section id="olivetti-dot" aria-labelledby="olivetti-title">{" "}<div class="family-heading">{" "}<h2 id="olivetti-title">Olivetti Dot</h2>{" "}<span>Regular · Dot matrix</span>{" "}</div>{" "}<p>A dot-matrix alphabet with round marks and proportional spacing. One empty column separates the letters.</p>{" "}<div class="specimen-tools" hidden data-specimen-tools>{" "}<label id="olivetti-size-label" for="olivetti-size">Specimen size</label>{" "}<button class="specimen-size-cycle" type="button" id="olivetti-size" aria-controls="olivetti-specimen" aria-labelledby="olivetti-size-label olivetti-size-value">{" "}<span id="olivetti-size-value">40 px</span>{" "}</button>{" "}<span id="specimen-help">Click the text to try your own words.</span>{" "}</div>{" "}<p data-font-status role="status" hidden></p>{" "}<div data-olivetti-samples>{" "}<div id="olivetti-specimen" class="dot-specimen" contenteditable="plaintext-only" role="textbox" aria-label="Try Olivetti Dot" aria-multiline="true" aria-describedby="specimen-help" spellcheck="false">Every dot counts.</div>{" "}<div class="alphabet" aria-label="Olivetti Dot alphabet and supported characters">{" "}<div>ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>{" "}<div>abcdefghijklmnopqrstuvwxyz</div>{" "}<div>0123456789</div>{" "}<div>{'!"#$%&\'()*+,-./:;<=>?@[\\]^_|~ − © ÅÆØåæø'}</div>{" "}<div>$ £ ¥ € ¢ ¤ ₩ ₹ ₽ ₺ ₱ ฿ ₿ ₦ ₸</div>{" "}</div>{" "}</div>{" "}<p class="family-detail">115 encoded characters, including spaces. English alphabet, numerals, punctuation, the true minus, Å Æ Ø å æ ø and fifteen currency signs. Characters outside this set use a fallback.</p>{" "}</section>{" "}<section id="supernatural" aria-labelledby="supernatural-title">{" "}<div class="family-heading">{" "}<h2 id="supernatural-title">Supernatural</h2>{" "}<span>Handwriting · In development</span>{" "}</div>{" "}<p>A typeface based on Joachim’s own handwriting. Personal quirks, uneven forms and the rhythm of words belong in the design.</p>{" "}<dl class="development-details">{" "}<div><dt>Starting alphabet</dt><dd>English</dd></div>{" "}<div><dt>Planned variation</dt><dd>About ten forms per letter</dd></div>{" "}<div><dt>Intended behaviour</dt><dd>Contextual letter selection, natural spacing and rhythm</dd></div>{" "}<div><dt>Next step</dt><dd>Original handwriting scans</dd></div>{" "}</dl>{" "}<p class="pending">The specimen is still to come. Handwriting scans, outlines and font files have not been supplied. This description is set in the system font.</p>{" "}</section>{" "}<section id="system-fonts" aria-labelledby="system-fonts-title">{" "}<h2 id="system-fonts-title">System fonts</h2>{" "}<p>Compare the arrows as the letters and figures change. Select a line to try your own text.</p>{" "}{systemFonts.map(font => (
      <div class="system-family">{" "}<div class="family-heading"><h3>{font.name}</h3><span>{font.detail}</span></div>{" "}<div class={`system-specimen face-${font.face}`} contenteditable="plaintext-only" role="textbox" aria-label={`Try ${font.name}`} aria-multiline="true" spellcheck="false">26.2% → 5.5%　← ↑ ↓ ↗ ↔</div>{" "}</div>
    ))}{" "}</section>{" "}</div>{" "}</>);
}
