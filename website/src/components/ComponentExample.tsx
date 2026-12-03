/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { EXAMPLES } from '../lib/examples';
import ExampleCode from './ExampleCode';
import ExampleViewToggle from './ExampleViewToggle';
interface Props { example: string; compact?: boolean; }

const files = assets(import.meta.url, { styles: ["../styles/component-example.css"], scripts: ["./ComponentExample.client.ts"] });

export default async function ComponentExample(ctx: Ctx<any>) {
  ctx.use(files);
  const { example } = ctx.props;
  const sample = EXAMPLES[example];
  if (!sample) throw new Error(`Unknown component example: ${example}`);
  return <><section class="component-example not-content" data-ds-not-prose data-example-view data-example={example} aria-label={sample.title}>{" "}<div class="example-toolbar">{" "}<span>{sample.title}</span>{" "}<ExampleViewToggle />{" "}</div>{" "}<div data-example-preview>{" "}<iframe data-src={`/examples/${example}/`} title={`${sample.title} — interactive preview`} scrolling="no" style={`height: ${sample.height ?? 160}px;`} data-fit={sample.fit} data-preview-frame></iframe>{" "}<noscript><a href={`/examples/${example}/`}>Open the example</a></noscript>{" "}<p class="example-hint">{sample.hint}</p>{" "}</div>{" "}<div data-example-source hidden><ExampleCode html={sample.html} script={sample.script} /></div>{" "}</section>{" "}</>;
}
