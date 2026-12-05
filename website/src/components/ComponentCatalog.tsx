/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import ComponentExample from './ComponentExample';
import { PAGE_EXAMPLES } from '../lib/examples';
import { LAYERS } from '../lib/component-directory';

const files = assets(import.meta.url, { styles: ["../../../ds1/1-root/cocNMJ-styling/one.css","./ComponentCatalog.css"], scripts: ["./ComponentCatalog.client.ts"] });

export default async function ComponentCatalog(ctx: Ctx<any>) {
  ctx.use(files);
  const inCode = (tag: string) => (tag.startsWith('ds-') ? `<${tag}>` : tag);
  return <><div class="docs-tool not-content" data-ds-not-prose><div class="directory component-catalog" data-view="examples">{" "}<ds-button split literal class="directory-toggle" aria-label="Show components as" options="examples:Examples,names:Name,tags:<element>" value="examples" data-view-choice></ds-button>{" "}<div class="gallery-intro">{" "}<p>See the actual components. Try their controls, switch the preview’s theme, then copy the code.</p>{" "}<label for="component-search">Find a component</label>{" "}<ds-input id="component-search" type="search" placeholder="Button, tooltip, ds-input…"></ds-input>{" "}<p id="component-count" role="status" aria-live="polite"></p>{" "}</div>{" "}<div class="examples-gallery">{" "}{LAYERS.filter(layer => layer.number > 1).map(layer => (
          <section class="gallery-layer" aria-labelledby={`examples-layer-${layer.number}`}>{" "}<h2 id={`examples-layer-${layer.number}`}>{layer.name}</h2>{" "}<p>{layer.summary}</p>{" "}<div class="gallery-entries">{" "}{layer.entries.map(entry => {
                const example = PAGE_EXAMPLES[entry.href.replace(/^\/|\/$/g, '')]?.[0];
                return <article data-component-search={`${entry.name} ${entry.tag ?? ''} ${layer.name}`.toLowerCase()}>{" "}<div class="gallery-entry-heading"><a href={entry.href}>{entry.name}</a>{entry.tag && <code>{`<${entry.tag}>`}</code>}</div>{" "}{example ? <ComponentExample example={example} compact /> : <p><a href={entry.href}>Read the composition guide</a></p>}{" "}<a class="gallery-docs-link" href={entry.href}>Usage and API</a>{" "}</article>;
              })}{" "}</div>{" "}</section>
        ))}{" "}<p id="component-empty" hidden>No components match. Try another name.</p>{" "}</div>{" "}{LAYERS.map((layer) => (
        <section class="directory-layer" data-color={layer.color} aria-labelledby={`layer-${layer.number}`}>{" "}<div class="directory-layer-head">{" "}<h2 id={`layer-${layer.number}`}><span class="directory-swatch" aria-hidden="true"></span>{layer.name}</h2>{" "}<p>{layer.summary}</p>{" "}</div>{" "}<ul>{" "}{layer.entries.map((entry) => (
              <li>{" "}<a href={entry.href} data-untagged={entry.tag ? undefined : ''}>{" "}<span class="directory-name">{entry.name}</span>{" "}<span class="directory-tag">{entry.tag ? inCode(entry.tag) : entry.name}</span>{" "}</a>{" "}</li>
            ))}{" "}</ul>{" "}</section>
      ))}{" "}</div></div>{" "}</>;
}
