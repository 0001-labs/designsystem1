/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./FeedbackLoop.client.ts"] });

export default async function FeedbackLoop(ctx: Ctx<any>) {
  ctx.use(files);
  return <></>;
}
