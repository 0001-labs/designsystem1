/** @jsxImportSource @0001-labs/docs-kit */
import { raw, type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { LAYOUT_EXAMPLES } from '../../../lib/layout-examples';
import { TAG_LAYERS } from '../../../lib/component-layers';

export function getStaticPaths() {
  return Object.keys(LAYOUT_EXAMPLES).map(layout => ({ params: { layout } }));
}

const styles = ['../../../../../ds1/1-root/one.css', './[layout].css'];

export default function Layout(ctx: Ctx) {
  const layout = ctx.params.layout!;
  const { html, script, seo, name, library } = LAYOUT_EXAMPLES[layout];
  const tags = new Set(`${html} ${script ?? ''}`.match(/\bds-[a-z0-9-]+/g));
  const known = [...tags].filter(tag => TAG_LAYERS[tag]);
  const layers = Object.fromEntries(known.map(tag => [tag, TAG_LAYERS[tag].layer]));
  const components = [...new Set(known.map(tag => TAG_LAYERS[tag].file))].sort();
  ctx.use(assets(import.meta.url, { styles, scripts: [...components, './[layout].client.ts'] }));
  return <>{raw('<!DOCTYPE html>')}<html lang={seo?.lang ?? 'en'} class="light-theme">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex" />
      <title>{seo?.title ?? `${name} layout — example`}</title>
      {seo && <>
        <meta name="description" content={seo.description} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        {seo.structuredData.map(data => <script type="application/ld+json" set:html={JSON.stringify(data).replaceAll('<', '\\u003c')} />)}
      </>}
      {library && <script set:html="window.DS_ONE_PREFERENCES = { ...window.DS_ONE_PREFERENCES, themePaper: false };" />}
    </head>
    <body data-layout={layout} data-layers={JSON.stringify(layers)}>
      {library ? <link rel="stylesheet" href={library.href} data-library={library.name} />
        : <link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />}
      <main id="sample" data-ds-surface set:html={html} />
      <div id="layers" aria-hidden="true"></div>
      {script && <script set:html={`document.addEventListener('layout-ready', function () {\n${script.replace(/<\/script/gi, '<\\/script')}\n}, { once: true });`} />}
    </body>
  </html></>;
}
