/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./punch-card.css"], scripts: ["./punch-card.client.ts"] });

export default async function PunchCard(ctx: Ctx<any>) {
  ctx.use(files);
  const HAIKU = ['Twelve rows of silence', 'light gets through where I was punched', 'do not fold me now'];
  return <><AlignedStudy slug="punch-card" theme="dark">{" "}<main class="stage pc">{" "}<header class="pc-head">{" "}<p class="pc-lab">Westmarch University Computing Laboratory</p>{" "}<p class="pc-job">Job 4417, deck of one card<br />Submitted 14 November 2026, 02.10</p>{" "}</header>{" "}<h1 class="pc-poem" aria-label={HAIKU.join(' / ')}>{" "}{HAIKU.map(line => <span>{line}</span>)}{" "}</h1>{" "}<div class="pc-card-wrap" id="wrap">{" "}<svg class="pc-card" id="card" role="img" aria-labelledby="pc-card-label"><title id="pc-card-label">The haiku punched into an eighty-column card</title></svg>{" "}</div>{" "}<section class="pc-key" aria-label="How to read the card">{" "}<p class="pc-read" id="read" aria-live="polite">Seventeen syllables in eighty columns, not one to spare. Point at a column to read it.</p>{" "}<button type="button" class="pc-lamp" id="lamp" aria-pressed="false">Hold it up to the lamp</button>{" "}<dl class="pc-zones">{" "}<div><dt>A to I</dt><dd>a hole in row 12 and one in 1 to 9</dd></div>{" "}<div><dt>J to R</dt><dd>a hole in row 11 and one in 1 to 9</dd></div>{" "}<div><dt>S to Z</dt><dd>a hole in row 0 and one in 2 to 9</dd></div>{" "}<div><dt>0 to 9</dt><dd>one hole, in its own row</dd></div>{" "}<div><dt>/ . ,</dt><dd>0 and 1; 12, 3 and 8; 0, 3 and 8</dd></div>{" "}</dl>{" "}<form class="pc-punch" id="punch">{" "}<label for="pc-line">Punch your own line, up to eighty characters</label>{" "}<div class="pc-field">{" "}<input id="pc-line" name="line" maxlength="80" autocomplete="off" spellcheck="false" placeholder="HELLO, OPERATOR" />{" "}<button type="submit">Punch</button>{" "}</div>{" "}</form>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
