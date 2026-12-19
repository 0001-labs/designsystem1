/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
interface Props { mode: 'windows' | 'apps' | 'chat' | 'chrome'; }

const files = assets(import.meta.url, { scripts: ["./PlatformExamples.client.ts"], scoped: './PlatformExamples.scoped.css' });

export default async function PlatformExamples(ctx: Ctx<any>) {
  ctx.use(files);
  const { mode } = ctx.props;
  const kinds = mode === 'windows'
    ? [['macos', 'macOS'], ['safari', 'Safari'], ['chrome', 'Google Chrome'], ['edge', 'Microsoft Edge']]
    : mode === 'apps' ? [['claude', 'Claude'], ['codex', 'Codex'], ['figma', 'Figma']]
    : mode === 'chat' ? [['claude-chat', 'Claude chat'], ['chatgpt', 'ChatGPT'], ['codex-chat', 'ChatGPT in Codex mode'], ['chatgpt-web', 'ChatGPT web']]
    : [['macos', 'macOS'], ['macos-compact', 'Compact Mac'], ['safari', 'Safari'], ['chrome', 'Google Chrome'], ['edge', 'Microsoft Edge'], ['ios', 'iPhone status'], ['ipados', 'iPad status'], ['safari-ios', 'iPhone Safari'], ['chrome-android', 'Android Chrome']];
  const chatSizes: Record<string, [number, number]> = {
    'claude-chat': [1340, 840], chatgpt: [1190, 918], 'codex-chat': [1190, 918], 'chatgpt-web': [1280, 800],
  };
  return ctx.scope(files.cid, <><div class="platform-examples not-content" data-ds-not-prose>{" "}{kinds.map(([kind, label]) => <section aria-label={`${label} ${mode === 'chrome' ? 'controls' : 'window'}`}>{" "}<h3>{label}</h3>{" "}{['light', 'dark'].map(appearance => <figure>{" "}<figcaption>{appearance === 'light' ? 'Light' : 'Dark'}{mode === 'chat' && <ds-button secondary data-play-chat="">Replay</ds-button>}</figcaption>{" "}<div class="platform-fit" style={mode === 'chat' ? `aspect-ratio:${chatSizes[kind].join('/')}` : undefined} aria-label={`${label}, ${appearance} appearance`}>{" "}{mode === 'windows' ? <ds-window kind={kind} appearance={appearance} label="Room shop" address="shop.example" class="window-example">{" "}<iframe title={`${label} shop preview, ${appearance}`} src="/examples/layouts/shop/" loading="lazy"></iframe>{" "}</ds-window> : mode === 'apps' ? <ds-window kind={kind} appearance={appearance} label="Room shop" address="https://shop.example" username="Studio" model={kind === 'claude' ? 'Opus 5.5' : ''} items={kind === 'figma' ? 'Header, Rooms, Footer' : 'Booking form, Dark mode'} prompt="Give the shop a calmer header with the rooms first." reply="Done. The header is quieter and the rooms lead the page; the preview shows it." class="window-example">{" "}<iframe title={`${label} shop preview, ${appearance}`} src="/examples/layouts/shop/" loading="lazy"></iframe>{" "}</ds-window> : mode === 'chat' ? <ds-window kind={kind} appearance={appearance} viewport-width={chatSizes[kind][0]} viewport-height={chatSizes[kind][1]} label="Room bookings" username="Studio · Team" model={kind === 'claude-chat' ? 'Fable 5.2 High' : 'GPT-6.3 Astra Extra High'} project="Room shop" items="Dark mode, Booking form" prompt="Who is arriving this week?" tool="Room shop · Show bookings" app reply="Four rooms are booked from Thursday. The shop shows them above." class="window-example">{" "}<iframe title={`${label} shop surface, ${appearance}`} src="/examples/layouts/shop/" loading="lazy" style="height:240px"></iframe>{" "}</ds-window> : <div class:list={['chrome-example', { phone: kind === 'ios' || kind === 'safari-ios' || kind === 'chrome-android' }]} data-appearance={appearance}>{" "}<ds-app-chrome kind={kind} appearance={appearance} label="Room shop" address="shop.example" time="00:01"></ds-app-chrome>{" "}</div>}{" "}</div>{" "}</figure>)}{" "}</section>)}{" "}</div>{" "}</>);
}
