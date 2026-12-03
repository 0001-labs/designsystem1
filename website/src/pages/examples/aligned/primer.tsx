/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./primer.css"], scripts: ["./primer.client.ts"] });

export default async function Primer(ctx: Ctx<any>) {
  ctx.use(files);
  const forms = [
    { id: 'square', name: 'das quadrat', colour: 'red', lesson: 'the square is calm. it rests on all four sides and asks nothing of the eye. it is the colour of a thing that has been set down and will stay: red.' },
    { id: 'triangle', name: 'das dreieck', colour: 'yellow', lesson: 'the triangle is restless. its point goes somewhere and takes the eye along. the sharpest form wants the sharpest colour: yellow.' },
    { id: 'circle', name: 'der kreis', colour: 'blue', lesson: 'the circle turns and never arrives. it has no corner to stop at. deep and cool, it sinks back from the page into blue.' },
  ];
  const colours = ['red', 'yellow', 'blue'];
  const words: Record<string, string> = { red: 'rot', yellow: 'gelb', blue: 'blau' };
  const shape = (id: string, size = 16) => {
    const m = size / 16;
    if (id === 'square') return `<rect x="${1 * m}" y="${1 * m}" width="${14 * m}" height="${14 * m}" />`;
    if (id === 'circle') return `<circle cx="${8 * m}" cy="${8 * m}" r="${7 * m}" />`;
    const h = 14 * Math.sqrt(3) / 2;
    return `<path d="M${1 * m} ${15 * m}H${15 * m}L${8 * m} ${(15 - h) * m}Z" />`;
  };
  return <><AlignedStudy slug="primer" theme="light">{" "}<main class="stage primer" lang="en">{" "}<header class="sheet-head">{" "}<h1>die drei grundformen</h1>{" "}<p class="course">werkhaus nord, vorkurs<br />wintersemester 1923/24</p>{" "}<p class="sheet"><span>blatt</span><b>3</b></p>{" "}</header>{" "}{forms.map((form, index) => (
      <section class={`form form-${index + 1}`} aria-labelledby={`name-${form.id}`}>{" "}<button type="button" class="field" data-form={form.id} data-colour={form.colour} aria-label={`${form.name}: ${words[form.colour]}. press to change its colour`}>{" "}<svg viewBox="0 0 16 16" aria-hidden="true" set:html={shape(form.id)} />{" "}</button>{" "}<h2 id={`name-${form.id}`}>{form.name}</h2>{" "}<p class="lesson">{form.lesson}</p>{" "}</section>
    ))}{" "}<aside class="answer" aria-live="polite">{" "}<h2>aufgabe 1</h2>{" "}<p class="ask">fill each form with the colour it asks for. press a form to change its colour.</p>{" "}<table class="matrix" aria-label="form and colour">{" "}<thead><tr><th></th>{colours.map(c => <th scope="col"><span class={`chip ${c}`}></span>{words[c]}</th>)}</tr></thead>{" "}<tbody>{" "}{forms.map(form => (
            <tr data-row={form.id}>{" "}<th scope="row">{form.name.split(' ')[1]}</th>{" "}{colours.map(c => <td data-colour={c}><svg viewBox="0 0 16 16" aria-hidden="true" set:html={shape(form.id)} /></td>)}{" "}</tr>
          ))}{" "}</tbody>{" "}</table>{" "}<p class="verdict" id="verdict">you agree with the master on three of three forms.</p>{" "}</aside>{" "}<figure class="construct">{" "}<svg viewBox="0 0 16 8" aria-hidden="true">{" "}<g class="thin">{" "}<path d="M1 7H7" />{" "}<path d="M1 7A6 6 0 0 1 6.2 4" /><path d="M7 7A6 6 0 0 0 1.8 4" />{" "}<circle cx="12" cy="4" r="3" /><path d="M12 4l2.1-2.1" /><circle cx="12" cy="4" r="0.15" class="dot" />{" "}<path d="M1 0.5H15" class="dash" />{" "}</g>{" "}<g class="bold"><path d="M1 7H7L4 1.8Z" /></g>{" "}</svg>{" "}<figcaption>aufgabe 2: draw the triangle with a compass, two arcs from the ends of its base. then the circle, its point marked.</figcaption>{" "}</figure>{" "}<figure class="rhythm">{" "}<figcaption>aufgabe 3: rhythm. set the forms in a row, then answer each row with its opposite.</figcaption>{" "}<svg id="rhythm" aria-hidden="true"></svg>{" "}</figure>{" "}<p class="foot">ink, ruler, compass and the three tempera colours from the store. hand in by saturday, name on the back.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
