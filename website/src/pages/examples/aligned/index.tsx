/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
import { SECTIONS, STUDIES, studyHref } from '../../../data/aligned-studies';

const files = assets(import.meta.url, { styles: ["./index.css"], scripts: ["./index.client.ts"] });

export default async function Index(ctx: Ctx<any>) {
  ctx.use(files);
  const pad = (n: number) => String(n).padStart(String(STUDIES.length).length, '0');
  const numbered = STUDIES.map((study, index) => ({ ...study, number: index + 1 }));
  const sections = SECTIONS.map(section => ({ ...section, studies: numbered.filter(study => study.section === section.key) })).filter(section => section.studies.length);
  return <><AlignedStudy theme="dark" scroll>{" "}<main class="sheet">{" "}<header class="masthead">{" "}<h1>Aligned studies</h1>{" "}<p>{STUDIES.length} pages drawn on Desktop aligned, where a computer’s window is a whole number of squares wide and whole rows start at the top edge. Each takes after a kind of site or printed matter, often paired with something it would never meet. Kept here, unpublished.</p>{" "}<p class="keys">Open one, then step through all of them in order with ← and →. I or Escape comes back to its section; the chip on the last row turns the grid on.</p>{" "}</header>{" "}<nav class="sections" aria-label="Sections">{" "}{sections.map(section => (
        <a href={`#${section.key}`} data-section={section.key}>{section.title} <span>{section.studies.length}</span></a>
      ))}{" "}</nav>{" "}{sections.map(section => (
      <section class="section" id={section.key} data-section={section.key} hidden aria-labelledby={`${section.key}-title`}>{" "}<h2 id={`${section.key}-title`}>{section.title}</h2>{" "}<p class="about">{section.about}</p>{" "}<ol class="frames">{" "}{section.studies.map(study => (
            <li>{" "}<a href={studyHref(study.slug)}>{" "}<span class="thumb"><iframe data-src={studyHref(study.slug)} loading="lazy" tabindex="-1" aria-hidden="true" title={study.title}></iframe></span>{" "}<span class="caption"><b><i>{pad(study.number)}</i>{study.title}</b><span>{study.after}</span></span>{" "}</a>{" "}</li>
          ))}{" "}</ol>{" "}</section>
    ))}{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
