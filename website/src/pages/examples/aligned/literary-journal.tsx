/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
interface Entry { title: string; by: string; page: number; first: string; also?: string }
interface Section { name: string; entries: Entry[] }

const files = assets(import.meta.url, { styles: ["./literary-journal.css"], scripts: ["./literary-journal.client.ts"] });

export default async function LiteraryJournal(ctx: Ctx<any>) {
  ctx.use(files);
  const SECTIONS: Section[] = [
    { name: 'Fiction', entries: [
      { title: 'The Ferryman’s Daughter Learns to Swim', by: 'Maren Okafor', page: 3, first: 'Nobody on the island could swim, which was why everyone owned a boat.' },
      { title: 'Inventory', by: 'Tomás Herrera Vidal', page: 15, first: 'The house was sold with its contents, and the contents included my grandmother’s opinions.' },
      { title: 'A Quiet Week in March', by: 'Hannah Leckie', page: 26, first: 'On Monday the heron came back, and on Tuesday so did my brother.' },
    ] },
    { name: 'Poems', entries: [
      { title: 'Three Poems from the Allotment', by: 'Idris Penhallow', page: 39, first: 'The beans have climbed the string again, as if the string were going somewhere.' },
      { title: 'Salt Marsh, November', by: 'Yuki Arai-Ford', page: 42, first: 'Grey on grey, and one white egret underlining it.' },
      { title: 'Instructions for the Night Ferry', by: 'Corinne Blaise', page: 44, first: 'Keep your ticket. Keep your coat on. Keep the lights of the town behind you for as long as you can.' },
    ] },
    { name: 'Essay', entries: [
      { title: 'On Reading the Same Book Every Winter', by: 'Ellis Marchbank', page: 49, first: 'I have read it eleven times now, and it has read me, I suspect, slightly more often.' },
    ] },
    { name: 'Translation', entries: [
      { title: 'The Lighthouse Keeper’s Ledger', by: 'Liv Haugland', also: 'translated from the Norwegian by Anna Kerr', page: 63, first: 'Lamp lit at 15.42. Wind south-west. Nothing else to report, which is everything.' },
    ] },
  ];
  return <><AlignedStudy slug="literary-journal" theme="light">{" "}<main class="stage lj" id="lj">{" "}<p class="lj-run lj-run-left">The Hollin Review</p>{" "}<p class="lj-run lj-run-right">Number Thirty-one, Winter</p>{" "}<blockquote class="lj-epigraph">{" "}<p>We read slowly so that the book has time to find us.</p>{" "}<footer>Agnes Rudd, to the first subscribers, 1961</footer>{" "}</blockquote>{" "}<p class="lj-margin" id="lj-margin" aria-hidden="true"></p>{" "}<p class="lj-hint" id="lj-hint">Rest on a title to read its first line.</p>{" "}<section class="lj-contents" aria-labelledby="lj-title">{" "}<h1 id="lj-title">Contents</h1>{" "}{SECTIONS.map(section => (
        <section class="lj-section">{" "}<h2>{section.name}</h2>{" "}<ol>{" "}{section.entries.map(entry => (
              <li tabindex="0" data-first={entry.first} class={entry.also ? 'lj-three' : undefined}>{" "}<span class="lj-entry-title">{entry.title}</span>{" "}<span class="lj-page">{entry.page}</span>{" "}<span class="lj-by">{entry.by}</span>{" "}{entry.also && <span class="lj-also">{entry.also}</span>}{" "}<span class="lj-first">{entry.first}</span>{" "}</li>
            ))}{" "}</ol>{" "}</section>
      ))}{" "}<p class="lj-notes"><span>Notes on contributors</span><span class="lj-page">76</span></p>{" "}</section>{" "}<p class="lj-colophon">Edited by Ruth Amberley and Joseph Kell. Set in a book face and printed letterpress in Hexham, four times a year, on paper with a little tooth.</p>{" "}<p class="lj-folio">v</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
