/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import SourceLink from '@0001-labs/docs-kit/layout/SourceLink';

const files = assets(import.meta.url, { styles: ["../../../ds1/1-root/cocNMJ-styling/one.css","../../../shared/site-navigation.css"], scripts: ["./MyHeader.client.ts"], scoped: './MyHeader.scoped.css' });

export default async function MyHeader(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <>{" "}<a slot="brand" class="ds-button site-brand" href="/">Design system 1</a>{" "}<SourceLink slot="actions" href="https://github.com/0001-labs/designsystem1" />{" "}</>);
}
