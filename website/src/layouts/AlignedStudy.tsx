/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, raw } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { STUDIES, studyAt, studyHref } from '../data/aligned-studies';
interface Props {
  slug?: string;
  theme?: 'light' | 'dark';
  fonts?: string;
  scroll?: boolean;
}

const files = assets(import.meta.url, { styles: ["../../../ds1/1-root/cocNMJ-styling/one.css","./AlignedStudy.css"], scripts: ["./AlignedStudy.client.ts"] });

export default async function AlignedStudy(ctx: Ctx<any>) {
  ctx.use(files);
  const { slug, theme = 'light', fonts, scroll = false } = ctx.props;
  const at = slug ? studyAt(slug) : null;
  const title = at ? `${at.study.title} — Aligned studies` : 'Aligned studies';
  const description = at ? at.study.after : `${STUDIES.length} studies on Desktop aligned, after kinds of sites and printed matter.`;
  const pad = (n: number) => String(n).padStart(String(STUDIES.length).length, '0');
  const back = at ? `/examples/aligned/#${at.study.section}` : '/examples/aligned/';
  return <>{raw('<!DOCTYPE html>')}{" "}<html lang="en" class={`${theme}-theme`} data-study={slug ?? 'index'} data-scroll={scroll ? '' : undefined}>{" "}<head>{" "}<meta charset="utf-8" />{" "}<meta name="viewport" content="width=device-width, initial-scale=1" />{" "}<meta name="robots" content="noindex" />{" "}<title>{title}</title>{" "}<meta name="description" content={description} />{" "}{fonts && <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />}{" "}{fonts && <link rel="stylesheet" href={fonts} />}{" "}<ctx.Slot name="head" />{" "}</head>{" "}<body>{" "}<ctx.Slot />{" "}{at && (
      <nav class="study-chip" aria-label="Aligned studies">{" "}<a href={studyHref(at.previous.slug)} rel="prev" aria-label={`Previous: ${at.previous.title}`} data-key="ArrowLeft">←</a>{" "}<a href={back} class="count" aria-label={`Study ${at.number} of ${STUDIES.length}; all studies`}>{pad(at.number)} / {STUDIES.length}</a>{" "}<a href={studyHref(at.next.slug)} rel="next" aria-label={`Next: ${at.next.title}`} data-key="ArrowRight">→</a>{" "}<button type="button" class="grid-toggle" aria-pressed="false">Grid</button>{" "}</nav>
    )}{" "}</body>{" "}</html>{" "}</>;
}
