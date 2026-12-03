/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { DOC_EXAMPLES } from '../../../shared/doc-examples';
interface Props { items: string; stack?: boolean; phone?: string; }

const files = assets(import.meta.url, { scripts: ['./ExampleWall.client.ts'], scoped: './ExampleWall.scoped.css' });

function example(id: string) {
  const found = DOC_EXAMPLES.find(entry => entry.id === id);
  if (!found) throw new Error(`Unknown example: ${id}`);
  return found;
}

export default async function ExampleWall(ctx: Ctx<any>) {
  ctx.use(files);
  const { items, stack, phone } = ctx.props as Props;
  const windows = items.trim().split(/\s+/).map(example);
  const handset = phone ? example(phone) : undefined;
  return ctx.scope(files.cid, <><div class:list={['wall', 'not-content', { stack }]} data-ds-not-prose>{" "}{windows.map(entry => (
    <div class="wall-item" data-doc-example={entry.id}>{" "}<ds-window kind="macos-compact" label={entry.label}>{" "}<div class="wall-screen" data-fit="1280"><iframe src={entry.href} title={`${entry.label} preview`} loading="lazy" tabindex="-1" scrolling="no"></iframe></div>{" "}</ds-window>{" "}<a class="wall-caption" href={entry.href}>{entry.label}</a>{" "}</div>
  ))}{" "}{handset && (
    <div class="wall-item wall-phone" data-doc-example={handset.id} data-fit="400">{" "}<div class="wall-handset"><ds-device-bezel device="iphone-17-pro-max-deep-blue" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" network="wifi" time="00:01" browser="safari" address={handset.href}>{" "}<iframe src={handset.href} title={`${handset.label} preview`} loading="lazy" tabindex="-1"></iframe>{" "}</ds-device-bezel></div>{" "}<a class="wall-caption" href={handset.href}>{handset.label}</a>{" "}</div>
  )}{" "}</div>{" "}</>);
}
