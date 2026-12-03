/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
type Entry = { text: string; slug: string; children: Entry[] };

const files = assets(import.meta.url, { scripts: ["./TableOfContents.client.ts"] });

export default async function TableOfContents(ctx: Ctx<any>) {
  ctx.use(files);
  const { toc } = ctx.locals.route;
  const flatten = (entries: Entry[], depth = 0): { label: string; href: string; depth: number }[] =>
    entries.flatMap(entry => [{ label: entry.text, href: `#${encodeURIComponent(entry.slug)}`, depth }, ...flatten(entry.children, depth + 1)]);
  return <>{toc && <ds-table-of-contents label="On this page" literal>{" "}{flatten(toc.items).map(item => <a href={item.href} data-depth={item.depth}>{item.label}</a>)}{" "}</ds-table-of-contents>}{" "}</>;
}
