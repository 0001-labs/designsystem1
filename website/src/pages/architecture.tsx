/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import StandalonePage from '@0001-labs/docs-kit/layout/StandalonePage';


const files = assets(import.meta.url, { styles: ["@0001-labs/aa/aa.css"], scripts: ["./architecture.client.ts"] });

export default async function Architecture(ctx: Ctx<any>) {
  ctx.use(files);
  return <><StandalonePage frontmatter={{ title: 'Architecture', editUrl: false }}>{" "}<ds1-architecture-document></ds1-architecture-document>{" "}</StandalonePage>{" "}</>;
}
