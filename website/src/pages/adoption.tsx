/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import StandalonePage from '@0001-labs/docs-kit/layout/StandalonePage';


const files = assets(import.meta.url, { scripts: ["./adoption.client.ts"] });

export default async function Adoption(ctx: Ctx<any>) {
  ctx.use(files);
  return <><StandalonePage frontmatter={{ title: 'Adoption', editUrl: false }}>{" "}<ds1-adoption-document></ds1-adoption-document>{" "}</StandalonePage>{" "}</>;
}
