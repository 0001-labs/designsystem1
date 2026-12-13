/** @jsxImportSource @0001-labs/docs-kit */
import { assets, type Ctx } from '@0001-labs/docs-kit';
import { Head } from '@0001-labs/docs-kit/layout/DocPage';
import PublicPreferences from './PublicPreferences';
import FeedbackLoop from './FeedbackLoop';

const files = assets(import.meta.url, {
  styles: ['../../../ds1/1-root/one.css', '../../../ds1/1-root/prose.css'],
  scripts: ['./MyHead.client.ts'],
});

export default function MyHead(ctx: Ctx) {
  ctx.use(files);
  return <>
    <Head><ctx.Slot /></Head>
    <meta name="color-scheme" content="light dark" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <PublicPreferences />
    <FeedbackLoop />
  </>;
}
