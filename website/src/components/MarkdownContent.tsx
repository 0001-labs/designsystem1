/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ["../../../ds1/1-root/prose.css"], scripts: ["./MarkdownContent.client.ts"] });

export default async function MarkdownContent(ctx: Ctx<any>) {
  ctx.use(files);
  return <><div class="markdown-content" data-ds-prose><ctx.Slot /></div>{" "}</>;
}
