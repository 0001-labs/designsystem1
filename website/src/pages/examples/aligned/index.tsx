/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
import { SECTIONS, STUDIES, studyHref } from '../../../data/aligned-studies';

const files = assets(import.meta.url, { styles: ["./index.css"], scripts: ["./index.client.ts"] });

export default async function Index(ctx: Ctx<any>) {
  ctx.use(files);
  const sections = SECTIONS.map(section => ({ ...section, studies: STUDIES.filter(study => study.section === section.key) })).filter(section => section.studies.length);
  return <><AlignedStudy theme="dark" scroll>{" "}<main class="sheet">{" "}<header class="masthead">{" "}<h1>Aligned studies</h1>{" "}<p>Use ← and → to browse. Choose Grid to see the squares. Escape returns here.</p>{" "}</header>{" "}<nav class="sections" aria-label="Sections">{" "}{sections.map(section => (
        <a href={`#${section.key}`} data-section={section.key}>{section.title}</a>
      ))}{" "}</nav>{" "}{sections.map(section => (
      <section class="section" id={section.key} data-section={section.key} hidden aria-labelledby={`${section.key}-title`}>{" "}<h2 id={`${section.key}-title`}>{section.title}</h2>{" "}<p class="about">{section.about}</p>{" "}<ol class="frames">{" "}{section.studies.map(study => (
            <li>{" "}<a href={studyHref(study.slug)}>{" "}<span class="thumb"><iframe data-src={studyHref(study.slug)} loading="lazy" tabindex="-1" aria-hidden="true" title={study.title}></iframe></span>{" "}<span class="caption"><b>{study.title}</b></span>{" "}</a>{" "}</li>
          ))}{" "}</ol>{" "}</section>
    ))}{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
