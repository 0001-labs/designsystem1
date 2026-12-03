/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./chair-keynote.css"], scripts: ["./chair-keynote.client.ts"] });

export default async function ChairKeynote(ctx: Ctx<any>) {
  ctx.use(files);
  const CLAIMS = [
    { big: '7', line: 'back slats. The most we have ever fitted to a chair.' },
    { big: '0', line: 'batteries. Sits all day. There was never a charger in the box.' },
    { big: '2', line: 'hand-turned rings on each front leg. Twice the rings.' },
  ];
  const ROWS = [
    ['Legs', '4', '4', '4'],
    ['Back slats', '3', '5', '7'],
    ['Seat', 'Flat', 'Dished', 'Dished, deeper'],
    ['Turned rings', 'None', '1 a leg', '2 a leg'],
    ['Weight', '6.1 kg', '5.6 kg', '5.2 kg'],
    ['People seated', '1', '1', '1'],
    ['From', '€390', '€450', '€590'],
  ];
  const FINISHES = [
    { name: 'Bare teak', colour: '#b98d5f' },
    { name: 'Rose limewash', colour: '#e7a39a' },
    { name: 'Harbour limewash', colour: '#8fa6b8' },
    { name: 'Smoke', colour: '#5d5751' },
  ];
  return <><AlignedStudy slug="chair-keynote" theme="dark">{" "}<main class="stage keynote">{" "}<nav class="product-nav" aria-label="Chair 4 Pro">{" "}<b>Chair 4 Pro</b>{" "}<span class="links"><a href="#compare">Compare</a><a href="#finishes">Finishes</a><button type="button" class="buy">Buy</button></span>{" "}</nav>{" "}<header class="hero-copy">{" "}<p class="new">New</p>{" "}<h1>Chair 4 Pro</h1>{" "}<p class="sub">The most chair we’ve ever made.</p>{" "}<p class="price">From €590, or €49.17 a month for 12 months.</p>{" "}</header>{" "}<figure class="hero" id="hero">{" "}<img src="/examples/images/chair.jpg" alt="Chair 4 Pro in bare teak with rose and harbour limewash on the back rail and slats" />{" "}</figure>{" "}<ul class="claims">{" "}{CLAIMS.map(claim => <li><b>{claim.big}</b><span>{claim.line}</span></li>)}{" "}</ul>{" "}<table class="compare" id="compare">{" "}<caption>Which chair is right for you?</caption>{" "}<thead><tr><th scope="col"><span class="sr">Feature</span></th><th scope="col">Chair 3</th><th scope="col">Chair 4</th><th scope="col">Chair 4 Pro</th></tr></thead>{" "}<tbody>{ROWS.map(([label, ...cells]) => <tr><th scope="row">{label}</th>{cells.map(cell => <td>{cell}</td>)}</tr>)}</tbody>{" "}</table>{" "}<section class="finishes" id="finishes" aria-label="Finishes">{" "}<h2>Four finishes. All of them wood.</h2>{" "}<ul>{" "}{FINISHES.map((finish, i) => (
          <li><button type="button" class:list={['swatch', { picked: i === 0 }]} style={`--c: ${finish.colour}`} aria-pressed={i === 0 ? 'true' : 'false'}><i></i><span>{finish.name}</span></button></li>
        ))}{" "}</ul>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
