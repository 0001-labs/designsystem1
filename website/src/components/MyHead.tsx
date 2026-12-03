/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets, defineVars } from '@0001-labs/docs-kit';
import { Head as Default } from '@0001-labs/docs-kit/layout/DocPage';

import PublicPreferences from './PublicPreferences';
import FeedbackLoop from './FeedbackLoop';
import cjkStylesheet from '../../../ds1/1-root/cjk.css?url';

const files = assets(import.meta.url, { scripts: ["./MyHead.client.ts"], scoped: './MyHead.scoped.css' });

export default async function MyHead(ctx: Ctx<any>) {
  ctx.use(files);
  const showsCjk = /^\/1-root\/(?:fonts|languages)\/?$/.test(ctx.url.pathname);
  return ctx.scope(files.cid, <><Default><ctx.Slot /></Default>{" "}<PublicPreferences docs />{" "}{showsCjk ? <link rel="stylesheet" href={cjkStylesheet} /> :
  <script set:html={defineVars({ cjkStylesheet }, "\n    if (/^(?:ja|zh)(?:-|$)/i.test(navigator.language)) {\n      const link = document.createElement('link');\n      link.rel = 'stylesheet';\n      link.media = 'print';\n      link.onload = () => { link.media = 'all'; };\n      link.href = cjkStylesheet;\n      document.head.append(link);\n    }\n  ")} />}{" "}<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />{" "}<FeedbackLoop />{" "}</>);
}
