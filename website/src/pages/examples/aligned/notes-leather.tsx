/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./notes-leather.css"], scripts: ["./notes-leather.client.ts"] });

export default async function NotesLeather(ctx: Ctx<any>) {
  ctx.use(files);
  const NOTES = [
    { time: '16:20', text: `Hardware shop, Saturday
  - 40 mm wood screws (brass, not the zinc ones)
  - sandpaper, 120 and 240
  - a hinge that doesn’t squeak; ask Morten which
  - picture wire
  - the little felt dots for under the chairs
  
  Do NOT come home with another tape measure.` },
    { time: '08:47', text: `Overheard on the 14 bus
  “He’s not lost, he’s between addresses.”
  
  “I only eat soup that’s been reheated at least once.”
  
  “The dog knows the timetable better than the driver does.”
  
  A woman with a cello case, to the cello case: “Nearly there.”` },
    { time: 'Yesterday', text: `Names for the cat
  Marmalade
  The Duchess
  Socks (vetoed: she has no socks)
  Pilchard
  Mrs Henderson
  Biscuit
  
  Currently answers to: the sound of a tin opening.` },
    { time: 'Tuesday', text: `Bread, attempt 4
  500 g flour, 350 g water, 10 g salt, a spoon of yesterday.
  Fold four times, half an hour apart.
  Overnight in the fridge.
  45 min at 240°, lid off for the last 15.
  
  Attempt 3 was a doorstop. Attempt 4 is a doorstop with ambitions.` },
    { time: '2 Nov', text: `Things to do when it rains
  Re-alphabetise the spice drawer (cumin is not under K)
  Learn the bass line of one song properly
  Write to Aunt Hedda: a real letter, with a stamp
  Find out what the knocking in the boiler is` },
    { time: '29 Oct', text: `Books Jens lent me (give back!)
  The one about lighthouses
  The cookbook with the egg on the cover
  A field guide to mushrooms, which I have not used, which is probably wise` },
    { time: '21 Oct', text: `Questions for the dentist
  Is it normal that the left side hums when I drink cold water?
  Does flossing count if I only do it the night before?` },
    { time: '12 Oct', text: `Ida’s birthday, 23rd
  She said “nothing”. Last year that meant a blue teapot.
  Look for: a blue teapot. A different blue.` },
  ];
  const firstLine = (text: string) => text.split('\n')[0];
  return <><AlignedStudy slug="notes-leather" theme="dark">{" "}<main class="stage lea">{" "}<div class="lea-stitch" aria-hidden="true"></div>{" "}<header class="lea-bar">{" "}<span class="lea-count" id="count">{NOTES.length} Notes</span>{" "}<h1 id="title">{firstLine(NOTES[0].text)}</h1>{" "}<button type="button" class="lea-btn lea-add" id="add" aria-label="New note">+</button>{" "}</header>{" "}<nav class="lea-list" aria-label="Notes">{" "}<input class="lea-search" id="search" type="search" placeholder="Search" aria-label="Search notes" />{" "}<ul id="list">{" "}{NOTES.map((note, index) => (
          <li><button type="button" data-index={index} aria-current={index === 0 ? 'true' : undefined}><span>{firstLine(note.text)}</span><time>{note.time}</time></button></li>
        ))}{" "}</ul>{" "}</nav>{" "}<section class="lea-pad" aria-label="Note">{" "}<svg class="lea-torn" id="torn" aria-hidden="true" preserveAspectRatio="none"></svg>{" "}<p class="lea-date" id="date">Today 16:20</p>{" "}<textarea id="page" class="lea-page" spellcheck="false" aria-label="Note text">{NOTES[0].text}</textarea>{" "}</section>{" "}<footer class="lea-tools" aria-label="Note tools">{" "}<button type="button" class="lea-icon" id="prev" aria-label="Previous note"><svg viewBox="0 0 20 20"><path d="M 13 4 L 6 10 L 13 16 Z" /></svg></button>{" "}<button type="button" class="lea-icon" id="mail" aria-label="Email this note"><svg viewBox="0 0 20 20"><path d="M 3 5 H 17 V 15 H 3 Z M 3 5 L 10 11 L 17 5" class="lea-o" /></svg></button>{" "}<button type="button" class="lea-icon" id="trash" aria-label="Delete this note"><svg viewBox="0 0 20 20"><path d="M 5 6 H 15 L 14 17 H 6 Z M 4 4 H 16 M 8 4 V 2.5 H 12 V 4" class="lea-o" /></svg></button>{" "}<button type="button" class="lea-icon" id="next" aria-label="Next note"><svg viewBox="0 0 20 20"><path d="M 7 4 L 14 10 L 7 16 Z" /></svg></button>{" "}<p class="lea-said" id="said" aria-live="polite"></p>{" "}</footer>{" "}</main>{" "}</AlignedStudy>{" "}<script is:inline type="application/json" id="lea-notes" set:html={JSON.stringify(NOTES.map(note => note.text))} />{" "}</>;
}
