/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, raw } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { LAYOUT_EXAMPLES } from '../../../lib/layout-examples';
import { TAG_LAYERS } from '../../../lib/component-layers';
export function getStaticPaths() {
  return Object.keys(LAYOUT_EXAMPLES).map(layout => ({ params: { layout } }));
}

const files = assets(import.meta.url, { styles: ["../../../../../ds1/1-root/cocNMJ-styling/one.css","./[layout].css"], scripts: ["./[layout].client.ts"] });

export default async function Layout(ctx: Ctx<any>) {
  ctx.use(files);
  const layout = ctx.params.layout!;
  const sample = LAYOUT_EXAMPLES[layout];
  const layers = JSON.stringify(Object.fromEntries(Object.entries(TAG_LAYERS).map(([tag, info]) => [tag, info.layer])));
  return <>{raw('<!DOCTYPE html>')}{" "}<html lang={sample.seo?.lang ?? 'en'} class="light-theme">{" "}<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>{sample.seo?.title ?? `${sample.name} layout — example`}</title>{" "}{sample.seo && <meta name="description" content={sample.seo.description} />}{" "}{sample.seo && <meta property="og:title" content={sample.seo.title} />}{" "}{sample.seo && <meta property="og:description" content={sample.seo.description} />}{" "}{sample.seo?.structuredData.map(data => <script is:inline type="application/ld+json" set:html={JSON.stringify(data).replaceAll('<', '\\u003c')} />)}{" "}{/* A library brings its own paper: the theme leaves the canvas to the stylesheet. */}{" "}{sample.library && <script set:html={"window.DS_ONE_PREFERENCES = Object.assign({}, window.DS_ONE_PREFERENCES, { themePaper: false });"} />}{" "}</head>{" "}<body data-layout={layout} data-layers={layers}>{" "}{/* A library and the live DS1 design are siblings on the shared foundation. */}{" "}{!sample.library && <link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />}{" "}{sample.library && <link rel="stylesheet" href={sample.library.href} data-library={sample.library.name} />}{" "}<main id="sample" data-ds-surface></main>{" "}<div id="layers" aria-hidden="true"></div>{" "}</body>{" "}</html>{" "}</>;
}
