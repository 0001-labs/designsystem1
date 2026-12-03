/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import type { DirectoryEntry } from '../../../shared/component-directory';

const files = assets(import.meta.url, { scoped: './LargeDirectoryList.scoped.css' });

export default async function LargeDirectoryList(ctx: Ctx<any>) {
  ctx.use(files);
  const { entries } = ctx.props as { entries: DirectoryEntry[] };
  return ctx.scope(files.cid, <><ul class="large-directory not-content" data-ds-not-prose>{" "}{entries.map(entry => <li><a href={entry.href}>{entry.name}</a></li>)}{" "}</ul>{" "}</>);
}
