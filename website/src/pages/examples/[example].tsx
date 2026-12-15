/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, raw } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { EXAMPLES } from '../../lib/examples';
export function getStaticPaths() {
  return Object.keys(EXAMPLES).map(example => ({ params: { example } }));
}

const files = assets(import.meta.url, { styles: ["../../../../ds1/1-root/one.css","../../../../ds1/1-root/figures.css","./[example].css"], scripts: ["./[example].client.ts"] });

export default async function Example(ctx: Ctx<any>) {
  ctx.use(files);
  const example = ctx.params.example!;
  const sample = EXAMPLES[example];
  return <>{raw('<!DOCTYPE html>')}{" "}<html lang="en" class="light-theme">{" "}<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>{sample.title} — example</title>{" "}<script set:html={"window.DS_ONE_I18N = { autoLoad: false, persist: false }; if (window !== parent && new URL(document.referrer || 'about:blank').origin === location.origin) document.documentElement.setAttribute('data-ds-scaling-managed', '');"} />{" "}</head>{" "}<body data-example-id={example}>{" "}{" "}<link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />{" "}<main id="sample" set:html={sample.html}></main>{" "}<output id="event-output" aria-live="polite"></output>{" "}</body>{" "}</html>{" "}</>;
}
