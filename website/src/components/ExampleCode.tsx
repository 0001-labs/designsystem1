/** @jsxImportSource @0001-labs/docs-kit */
import { assets, type Ctx } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ['../styles/example-code.css'] });

export default function ExampleCode(ctx: Ctx<{ html: string; script?: string }>) {
  ctx.use(files);
  const { html, script } = ctx.props;
  const blocks = [{ label: 'Copy HTML', text: html }, ...(script ? [{ label: 'Copy JavaScript', text: script }] : [])];
  return <details class="example-code-source" data-example-source>
    <summary>Code</summary>
    {blocks.map(block => <div class="example-code-block">
      <button type="button" data-copy-example>{block.label}</button>
      <pre><code>{block.text}</code></pre>
    </div>)}
  </details>;
}
