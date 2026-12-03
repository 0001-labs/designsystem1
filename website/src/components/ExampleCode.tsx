/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
interface Props { html: string; script?: string; }

const files = assets(import.meta.url, { styles: ["../styles/example-code.css"], scripts: ["./ExampleCode.client.ts"] });

export default async function ExampleCode(ctx: Ctx<any>) {
  ctx.use(files);
  const { html, script } = ctx.props;
  const blocks = [{ id: 'html', label: 'Copy HTML', text: html }, ...(script ? [{ id: 'script', label: 'Copy JavaScript', text: script }] : [])];
  return <><div class="example-code-source" data-example-code>{" "}<div>{" "}{blocks.map(block => (
        <div class="example-code-block">{" "}<ds-button control="slotted"><button type="button" data-copy={block.id}>{block.label}</button></ds-button>{" "}<div class="example-code-editor" data-code-editor aria-label={block.id === 'html' ? 'HTML source' : 'JavaScript source'}></div>{" "}<pre><code data-source={block.id}>{block.text}</code></pre>{" "}</div>
      ))}{" "}</div>{" "}</div>{" "}</>;
}
