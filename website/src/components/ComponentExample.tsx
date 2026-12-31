/** @jsxImportSource @0001-labs/docs-kit */
import { assets, type Ctx } from '@0001-labs/docs-kit';
import { EXAMPLES } from '../lib/examples';
import ExampleCode from './ExampleCode';

const files = assets(import.meta.url, { styles: ['../styles/component-example.css'], scripts: ['./ComponentExample.client.ts'] });

export default function ComponentExample(ctx: Ctx<{ example: string }>) {
  ctx.use(files);
  const { example } = ctx.props;
  const sample = EXAMPLES[example];
  if (!sample) throw new Error(`Unknown component example: ${example}`);
  const href = `/examples/${example}/`;
  return <section class="component-example not-content" data-ds-not-text data-example={example} aria-label={sample.title}>
    <div class="example-toolbar"><a href={href}>{sample.title}</a></div>
    <iframe data-src={href} title={`${sample.title} — interactive preview`} scrolling="no"
      style={{ height: `calc(${sample.height ?? 160}px * var(--ds-sf, 1))` }} data-fit={sample.fit} data-preview-frame />
    <p class="example-hint">{sample.hint}</p>
    <ExampleCode html={sample.html} script={sample.script} />
  </section>;
}
